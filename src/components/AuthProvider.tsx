"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import {
  DATA_CHANGED_EVENT,
  pushLocalStateToCloud,
  syncUserCloudData,
} from "@/lib/cloudSync";
import {
  getFirebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  syncing: boolean;
  configured: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: false,
  syncing: false,
  configured: false,
  signInWithGoogle: async () => {},
  signOutUser: async () => {},
  syncNow: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [configured] = useState(() => isFirebaseConfigured());
  const [loading, setLoading] = useState(() => isFirebaseConfigured());
  const [syncing, setSyncing] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setLoading(false);

      if (nextUser) {
        setSyncing(true);
        try {
          await syncUserCloudData({
            uid: nextUser.uid,
            displayName: nextUser.displayName,
          });
        } catch {
          // Mantém uso local se Firestore estiver offline/indisponível
        } finally {
          setSyncing(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Escuta alterações locais para enviar à nuvem com debounce
  useEffect(() => {
    if (!user) return;

    const handleDataChanged = () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(async () => {
        setSyncing(true);
        try {
          await pushLocalStateToCloud({
            uid: user.uid,
            displayName: user.displayName,
          });
        } catch {
          // Falha silenciosa offline
        } finally {
          setSyncing(false);
        }
      }, 1200);
    };

    window.addEventListener(DATA_CHANGED_EVENT, handleDataChanged);
    return () => {
      window.removeEventListener(DATA_CHANGED_EVENT, handleDataChanged);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [user]);

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
  }, []);

  const syncNow = useCallback(async () => {
    if (!user) return;
    setSyncing(true);
    try {
      await syncUserCloudData({
        uid: user.uid,
        displayName: user.displayName,
      });
    } finally {
      setSyncing(false);
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        syncing,
        configured,
        signInWithGoogle,
        signOutUser,
        syncNow,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
