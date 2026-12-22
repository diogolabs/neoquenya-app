"use client";

import Link from "next/link";
import { BookOpen, Lock, LogIn } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";

export default function AuthGate({
  children,
  title,
  titleEn,
  description,
  descriptionEn,
}: {
  children: React.ReactNode;
  title?: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
}) {
  const { user, loading, configured, signInWithGoogle } = useAuth();
  const { locale, strings } = useLanguage();
  const isEn = locale === "en-GB";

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
            {(isEn && titleEn ? titleEn : title) ?? strings.authGate.defaultTitle}
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            {(isEn && descriptionEn ? descriptionEn : description) ??
              strings.authGate.defaultDesc}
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
            href="/dicionario"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-800/20 bg-[#f6f2e9] px-5 py-3 text-sm font-semibold text-[#10261e] hover:bg-amber-50 transition"
          >
            <BookOpen className="h-4 w-4" />
            <span>{strings.authGate.goDictionary}</span>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
