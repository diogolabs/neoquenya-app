import type { Metadata, Viewport } from "next";
import { Cinzel, Inter } from "next/font/google";
import Link from "next/link";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { AuthProvider } from "@/components/AuthProvider";
import AuthButton from "@/components/AuthButton";
import DesktopNav from "@/components/DesktopNav";
import AudioStatusToast from "@/components/AudioStatusToast";
import { LanguageProvider } from "@/components/LanguageProvider";
import LanguageToggle from "@/components/LanguageToggle";
import MobileBottomNav from "@/components/MobileBottomNav";
import MobileHeaderLinks from "@/components/MobileHeaderLinks";
import SiteFooter from "@/components/SiteFooter";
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
  metadataBase: new URL("https://neoquenya.diogolabs.dev.br"),
  title: "Neo-Quenya — Dicionário e Curso Interativo",
  description:
    "Venha aprender a língua dos elfos! Curso interativo no estilo Duolingo e dicionário de Neo-Quenya baseado no Eldamo.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "Neo-Quenya — Dicionário e Curso Interativo",
    description:
      "Venha aprender a língua dos elfos! Curso interativo no estilo Duolingo e dicionário de Neo-Quenya baseado no Eldamo.",
    url: "https://neoquenya.diogolabs.dev.br",
    siteName: "Neo-Quenya",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Neo-Quenya — Venha aprender a língua dos elfos!",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Neo-Quenya — Dicionário e Curso Interativo",
    description:
      "Venha aprender a língua dos elfos! Curso interativo no estilo Duolingo e dicionário de Neo-Quenya baseado no Eldamo.",
    images: ["/og-image.jpg"],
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
                    v2.8.0
                  </span>
                </span>
              </Link>

              <DesktopNav />

              <div className="flex md:hidden items-center gap-1.5">
                <LanguageToggle />
                <MobileHeaderLinks />
                <AuthButton />
              </div>
            </div>
          </header>

          <main className="flex-1 mx-auto w-full max-w-5xl px-3.5 sm:px-4 py-5 sm:py-6 pb-24 md:pb-6">
            {children}
          </main>

          <SiteFooter />
          <MobileBottomNav />
          <AudioStatusToast />
          <ServiceWorkerRegister />
        </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
