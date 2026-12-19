"use client";

import Link from "next/link";
import { Info, ScrollText } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function MobileHeaderLinks() {
  const { strings } = useLanguage();

  return (
    <>
      <Link
        href="/gramatica"
        aria-label={strings.nav.grammarAria}
        className="rounded-lg p-2 text-stone-300 hover:bg-white/10 transition"
      >
        <ScrollText className="h-4 w-4" />
      </Link>
      <Link
        href="/creditos"
        aria-label={strings.nav.creditsAria}
        className="rounded-lg p-2 text-stone-300 hover:bg-white/10 transition"
      >
        <Info className="h-4 w-4" />
      </Link>
    </>
  );
}
