"use client";

import { useState } from "react";
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function AuthButton() {
  const { user, loading, syncing, configured, signInWithGoogle, signOutUser } =
    useAuth();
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
          title="Sincronização em nuvem (configure as variáveis do Firebase)"
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
        >
          <CloudOff className="h-3.5 w-3.5 text-slate-400" />
          <span className="hidden sm:inline">Local</span>
        </button>
        {notice && (
          <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600 shadow-lg z-50">
            Progresso salvo neste aparelho. Para sincronizar na nuvem, configure
            as variáveis <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code>{" "}
            na Vercel.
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
        className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
      >
        <LogIn className="h-3.5 w-3.5" />
        <span>Entrar</span>
      </button>
    );
  }

  const firstName =
    user.displayName?.split(" ")[0] || user.email?.split("@")[0] || "Conta";

  return (
    <div className="flex items-center gap-1.5">
      <span
        title={
          syncing
            ? "Sincronizando progresso..."
            : `Sincronizado (${user.email ?? firstName})`
        }
        className="hidden md:inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 border border-emerald-200"
      >
        {syncing ? (
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-700" />
        ) : (
          <Cloud className="h-3.5 w-3.5 text-emerald-700" />
        )}
        <span>{firstName}</span>
      </span>
      <button
        type="button"
        onClick={() => signOutUser()}
        title="Sair da conta"
        className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Sair</span>
      </button>
    </div>
  );
}
