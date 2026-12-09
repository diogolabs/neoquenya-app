"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function LanguageToggle() {
  const { locale, toggleLocale } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      title={
        locale === "pt-BR"
          ? "Switch to British English (EN-UK)"
          : "Mudar para Português (PT-BR)"
      }
      className="inline-flex items-center gap-1 rounded-lg border border-amber-300/30 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-white/20 transition"
    >
      <span>{locale === "pt-BR" ? "🇧🇷" : "🇬🇧"}</span>
      <span>{locale === "pt-BR" ? "PT-BR" : "EN-UK"}</span>
    </button>
  );
}
