import type { Metadata, Viewport } from "next";
import { Cinzel, Inter } from "next/font/google";
import Link from "next/link";
import { Info, ScrollText } from "lucide-react";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { AuthProvider } from "@/components/AuthProvider";
import AuthButton from "@/components/AuthButton";
import DesktopNav from "@/components/DesktopNav";
import FinnishVoiceModal from "@/components/FinnishVoiceModal";
import PiperTtsStatusToast from "@/components/PiperTtsStatusToast";
import { LanguageProvider } from "@/components/LanguageProvider";
import LanguageToggle from "@/components/LanguageToggle";
import TtsVoiceToggle from "@/components/TtsVoiceToggle";
import MobileBottomNav from "@/components/MobileBottomNav";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-cinzel",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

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
  themeColor: "#10261e",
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
    <html lang="pt-BR" className={`${cinzel.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <LanguageProvider>
        <AuthProvider>
          <header className="sticky top-0 z-30 border-b border-amber-400/25 bg-[#10261e]/95 text-stone-100 backdrop-blur shadow-sm">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
              <Link
                href="/"
                className="flex items-center gap-2.5 font-bold text-lg text-amber-100"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/15 text-amber-300 shadow-sm">
                  ✦
                </span>
                <span className="font-elvish tracking-wide">
                  Neo-Quenya{" "}
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-amber-200 bg-amber-400/15 px-2 py-0.5 rounded-full border border-amber-300/30">
                    v2.6.1
                  </span>
                </span>
              </Link>

              <DesktopNav />

              <div className="flex md:hidden items-center gap-1.5">
                <TtsVoiceToggle />
                <LanguageToggle />
                <Link
                  href="/gramatica"
                  aria-label="Gramática do Neo-Quenya"
                  className="rounded-lg p-2 text-stone-300 hover:bg-white/10 transition"
                >
                  <ScrollText className="h-4 w-4" />
                </Link>
                <Link
                  href="/creditos"
                  aria-label="Créditos e Licenças"
                  className="rounded-lg p-2 text-stone-300 hover:bg-white/10 transition"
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

          <footer className="hidden md:block border-t border-amber-900/15 bg-[#efe9db]/80 py-4 text-center text-xs text-stone-600">
            <div className="mx-auto max-w-5xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span>
                Projeto educacional e sem fins lucrativos para estudo de
                Neo-Quenya.
              </span>
              <span>
                Dados lexicais:{" "}
                <a
                  href="https://eldamo.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-emerald-800"
                >
                  Eldamo (Paul Strack)
                </a>{" "}
                — Licença CC BY 4.0.
              </span>
            </div>
          </footer>
          <MobileBottomNav />
          <PiperTtsStatusToast />
          <FinnishVoiceModal />
          <ServiceWorkerRegister />
        </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
