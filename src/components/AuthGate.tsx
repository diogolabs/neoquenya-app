"use client";

import Link from "next/link";
import { BookOpen, Info, Lock, LogIn } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";

export default function AuthGate({
  children,
  title,
  description,
}: {
  children: React.ReactNode;
  title?: string;
  description?: string;
}) {
  const { user, loading, configured, signInWithGoogle } = useAuth();
  const { strings } = useLanguage();

  if (loading) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-900/15 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
        {strings.authGate.checking}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-800/20 bg-white p-7 sm:p-8 text-center shadow-sm space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#10261e] text-amber-300 shadow-sm">
          <Lock className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-bold text-[#10261e]">
            {title ?? strings.authGate.defaultTitle}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            {description ?? strings.authGate.defaultDesc}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
          {configured && (
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10261e] px-5 py-3 text-sm font-semibold text-amber-200 hover:bg-[#17362b] transition"
            >
              <LogIn className="h-4 w-4" />
              <span>{strings.authGate.signInGoogle}</span>
            </button>
          )}
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-800/20 bg-[#f6f2e9] px-5 py-3 text-sm font-semibold text-[#10261e] hover:bg-amber-50 transition"
          >
            <BookOpen className="h-4 w-4" />
            <span>{strings.authGate.goDictionary}</span>
          </Link>
        </div>

        <div className="mt-2 rounded-xl border border-amber-800/15 bg-[#fbf7ee] p-4 text-left text-xs leading-relaxed text-slate-700 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-[#10261e]">
            <Info className="h-3.5 w-3.5 shrink-0 text-emerald-800" />
            <span>{strings.authGate.systemReqTitle}</span>
          </div>
          <ul className="list-disc pl-4 space-y-1 marker:text-emerald-700">
            {strings.authGate.systemReqItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
