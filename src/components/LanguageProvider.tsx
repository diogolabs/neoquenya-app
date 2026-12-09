"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Locale, UI_STRINGS } from "@/lib/i18n";

const LOCALE_KEY = "neoquenya:locale:v1";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  strings: (typeof UI_STRINGS)[Locale];
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "pt-BR",
  setLocale: () => {},
  toggleLocale: () => {},
  strings: UI_STRINGS["pt-BR"],
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("pt-BR");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_KEY);
      if (saved === "pt-BR" || saved === "en-GB") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignora erro de localStorage
    }
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    try {
      localStorage.setItem(LOCALE_KEY, loc);
      document.documentElement.lang = loc;
    } catch {
      // Ignora erro de escrita
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "pt-BR" ? "en-GB" : "pt-BR");
  }, [locale, setLocale]);

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        strings: UI_STRINGS[locale],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
