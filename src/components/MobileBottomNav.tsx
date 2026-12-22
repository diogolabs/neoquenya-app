"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Brain,
  GraduationCap,
  ScrollText,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { strings } = useLanguage();

  if (!user) {
    return null;
  }

  const items = [
    { href: "/dicionario", label: strings.nav.dictionary, icon: BookOpen },
    { href: "/gramatica", label: strings.nav.grammar, icon: ScrollText },
    { href: "/curso", label: strings.nav.course, icon: GraduationCap },
    { href: "/revisao", label: strings.nav.review, icon: Brain },
    { href: "/ranking", label: strings.nav.ranking, icon: Trophy },
  ];

  return (
    <nav
      aria-label={strings.nav.mobileNavLabel}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-amber-400/20 bg-[#10261e]/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dicionario"
              ? pathname === "/dicionario"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                active
                  ? "text-amber-300"
                  : "text-stone-300 active:text-amber-200"
              }`}
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                  active ? "bg-amber-400/20 text-amber-200" : ""
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
