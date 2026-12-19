"use client";

import { useState } from "react";
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";

export default function AuthButton() {
  const { user, loading, syncing, configured, signInWithGoogle, signOutUser } =
    useAuth();
  const { strings } = useLanguage();
  const [notice, setNotice] = useState(false);

  if (loading) {
    return (
      <span className="rounded-lg px-2.5 py-1.5 text-xs text-slate-400">
        ...
      </span>
    );
  }

  if (!configured) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setNotice((v) => !v)}
          title={strings.nav.localTitle}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
        >
          <CloudOff className="h-3.5 w-3.5 text-slate-400" />
          <span className="hidden sm:inline">{strings.nav.local}</span>
        </button>
        {notice && (
          <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600 shadow-lg z-50">
            {strings.nav.localNoticePrefix}{" "}
            <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code>{" "}
            {strings.nav.localNoticeSuffix}
          </div>
        )}
      </div>
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => signInWithGoogle()}
        className="flex items-center gap-1.5 rounded-lg bg-amber-400/90 px-3 py-1.5 text-xs font-bold text-[#10261e] hover:bg-amber-300 transition shadow-sm"
      >
        <LogIn className="h-3.5 w-3.5" />
        <span>{strings.nav.signIn}</span>
      </button>
    );
  }

  const firstName =
    user.displayName?.split(" ")[0] ||
    user.email?.split("@")[0] ||
    strings.nav.accountFallback;

  return (
    <div className="flex items-center gap-1.5">
      <span
        title={
          syncing
            ? strings.nav.syncingTitle
            : `${strings.nav.syncedTitle} (${user.email ?? firstName})`
        }
        className="hidden md:inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-amber-200 border border-amber-300/30"
      >
        {syncing ? (
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-300" />
        ) : (
          <Cloud className="h-3.5 w-3.5 text-amber-300" />
        )}
        <span>{firstName}</span>
      </span>
      <button
        type="button"
        onClick={() => signOutUser()}
        title={strings.nav.signOutTitle}
        className="flex items-center gap-1 rounded-lg border border-white/20 px-2.5 py-1.5 text-xs font-medium text-stone-200 hover:bg-white/10 transition"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{strings.nav.signOut}</span>
      </button>
    </div>
  );
}
