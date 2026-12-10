"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Brain,
  GraduationCap,
  Info,
  ScrollText,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import AuthButton from "@/components/AuthButton";
import { useLanguage } from "@/components/LanguageProvider";
import LanguageToggle from "@/components/LanguageToggle";
import TtsVoiceToggle from "@/components/TtsVoiceToggle";

export default function DesktopNav() {
  const { user } = useAuth();
  const { strings } = useLanguage();
  const pathname = usePathname();

  const linkClass = (href: string) => {
    const active =
      href === "/" ? pathname === "/" : pathname.startsWith(href);
    return `flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
      active
        ? "bg-amber-400/20 text-amber-200 border border-amber-300/30"
        : "text-stone-200 hover:bg-white/10 hover:text-white"
    }`;
  };

  return (
    <nav className="hidden md:flex items-center gap-2 text-sm font-medium">
      <Link href="/" className={linkClass("/")}>
        <BookOpen className="h-4 w-4" />
        <span>{strings.nav.dictionary}</span>
      </Link>

      <Link href="/gramatica" className={linkClass("/gramatica")}>
        <ScrollText className="h-4 w-4" />
        <span>{strings.nav.grammar}</span>
      </Link>

      {user && (
        <>
          <Link href="/curso" className={linkClass("/curso")}>
            <GraduationCap className="h-4 w-4" />
            <span>{strings.nav.course}</span>
          </Link>
          <Link href="/revisao" className={linkClass("/revisao")}>
            <Brain className="h-4 w-4" />
            <span>{strings.nav.review}</span>
          </Link>
          <Link href="/ranking" className={linkClass("/ranking")}>
            <Trophy className="h-4 w-4" />
            <span>{strings.nav.ranking}</span>
          </Link>
        </>
      )}

      <Link href="/creditos" className={linkClass("/creditos")}>
        <Info className="h-4 w-4" />
        <span>{strings.nav.credits}</span>
      </Link>
      <TtsVoiceToggle />
      <LanguageToggle />
      <AuthButton />
    </nav>
  );
}
