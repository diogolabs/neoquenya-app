"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function SiteFooter() {
  const { strings } = useLanguage();

  return (
    <footer className="hidden md:block border-t border-amber-900/15 bg-[#efe9db]/80 py-4 text-center text-xs text-stone-600">
      <div className="mx-auto max-w-5xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>{strings.footer.edu}</span>
        <span>
          {strings.footer.data}{" "}
          <a
            href="https://eldamo.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-emerald-800"
          >
            Eldamo (Paul Strack)
          </a>{" "}
          — {strings.footer.license}
        </span>
      </div>
    </footer>
  );
}
