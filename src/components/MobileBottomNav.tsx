"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Brain, GraduationCap, Trophy } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dicionário", icon: BookOpen },
  { href: "/curso", label: "Curso", icon: GraduationCap },
  { href: "/revisao", label: "Revisão", icon: Brain },
  { href: "/ranking", label: "Ranking", icon: Trophy },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação principal mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-emerald-900/10 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                active
                  ? "text-emerald-700"
                  : "text-slate-500 active:text-emerald-700"
              }`}
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                  active ? "bg-emerald-100 text-emerald-800" : ""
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
