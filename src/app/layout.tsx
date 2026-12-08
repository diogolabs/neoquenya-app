import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BookOpen, Brain, GraduationCap, Info, Trophy } from "lucide-react";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { AuthProvider } from "@/components/AuthProvider";
import AuthButton from "@/components/AuthButton";
import MobileBottomNav from "@/components/MobileBottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neo-Quenya — Dicionário e Curso Interativo",
  description:
    "Aprenda Neo-Quenya no estilo Duolingo com dicionário e busca de palavras integrados baseados no Eldamo.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#047857",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col antialiased">
        <AuthProvider>
        <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-bold text-lg text-emerald-900"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
                ✦
              </span>
              <span>
                Neo-Quenya{" "}
                <span className="text-xs font-medium uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  v1.2
                </span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-2 text-sm font-medium">
              <Link
                href="/"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-emerald-900 hover:bg-emerald-50 transition"
              >
                <BookOpen className="h-4 w-4" />
                <span>Dicionário</span>
              </Link>
              <Link
                href="/curso"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-emerald-900 bg-emerald-50 hover:bg-emerald-100 transition"
              >
                <GraduationCap className="h-4 w-4" />
                <span>Curso</span>
              </Link>
              <Link
                href="/revisao"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-indigo-800 hover:bg-indigo-50 transition"
              >
                <Brain className="h-4 w-4" />
                <span>Revisão</span>
              </Link>
              <Link
                href="/ranking"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-amber-800 hover:bg-amber-50 transition"
              >
                <Trophy className="h-4 w-4" />
                <span>Ranking</span>
              </Link>
              <Link
                href="/creditos"
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-100 transition"
              >
                <Info className="h-4 w-4" />
                <span>Créditos</span>
              </Link>
              <AuthButton />
            </nav>

            <div className="flex md:hidden items-center gap-2">
              <Link
                href="/creditos"
                aria-label="Créditos e Licenças"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition"
              >
                <Info className="h-4 w-4" />
              </Link>
              <AuthButton />
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-5xl px-3.5 sm:px-4 py-5 sm:py-6 pb-24 md:pb-6">
          {children}
        </main>

        <footer className="hidden md:block border-t border-emerald-900/10 bg-white/70 py-4 text-center text-xs text-slate-500">
          <div className="mx-auto max-w-5xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>
              Projeto educacional e sem fins lucrativos para estudo de Neo-Quenya.
            </span>
            <span>
              Dados lexicais:{" "}
              <a
                href="https://eldamo.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-emerald-700"
              >
                Eldamo (Paul Strack)
              </a>{" "}
              — Licença CC BY 4.0.
            </span>
          </div>
        </footer>
        <MobileBottomNav />
        <ServiceWorkerRegister />
        </AuthProvider>
      </body>
    </html>
  );
}
