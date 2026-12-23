"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, Code2, Scale } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function CreditosPage() {
  const { strings } = useLanguage();
  const c = strings.credits;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dicionario"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{c.back}</span>
      </Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-900">
          <BookOpen className="h-5 w-5" />
          <h1 className="text-xl font-bold">{c.title}</h1>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-slate-700">
          <p>
            {c.introBeforeEldamo}{" "}
            <strong>Eldamo (Elvish Data Model)</strong>
            {c.introMid} <strong>Paul Strack</strong>
            {c.introAfter}
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              {c.officialSite}{" "}
              <a
                href="https://eldamo.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline"
              >
                https://eldamo.org/
              </a>
            </li>
            <li>
              {c.repository}{" "}
              <a
                href="https://github.com/pfstrack/eldamo"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline"
              >
                github.com/pfstrack/eldamo
              </a>
            </li>
            <li>
              {c.dataLicence}{" "}
              <strong>Creative Commons Attribution 4.0 (CC BY 4.0)</strong>.
            </li>
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-900">
          <Code2 className="h-5 w-5" />
          <h2 className="text-lg font-bold">{c.projectLicenceTitle}</h2>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-slate-700">
          <p>
            {c.projectLicenceIntro}{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-700 underline"
            >
              Creative Commons Attribution 4.0 (CC BY 4.0)
            </a>
            .
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              {c.codeRepoLabel}{" "}
              <a
                href="https://github.com/diogolabs/neoquenya-app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline"
              >
                github.com/diogolabs/neoquenya-app
              </a>
            </li>
            <li>
              {c.audioRepoLabel}{" "}
              <a
                href="https://github.com/diogolabs/neoquenya-audio"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline"
              >
                github.com/diogolabs/neoquenya-audio
              </a>
            </li>
          </ul>
          <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs sm:text-sm text-amber-950 font-medium">
            {c.logoException}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-900">
          <Scale className="h-5 w-5" />
          <h2 className="text-lg font-bold">{c.copyrightTitle}</h2>
        </div>
        <p className="text-sm leading-relaxed text-slate-700">
          {c.copyrightBodyBefore} <strong>J.R.R. Tolkien</strong>
          {c.copyrightBodyMid} <strong>{c.copyrightBodyHighlight}</strong>
          {c.copyrightBodyAfter}
        </p>
      </section>
    </div>
  );
}
