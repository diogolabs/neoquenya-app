"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  ScrollText,
  Search,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { GrammarSection } from "@/data/grammar";
import { getGrammarGroups } from "@/data/grammarEn";
import { localizeGrammarGroupMeta } from "@/lib/i18nCatalog";

function matchesQuery(section: GrammarSection, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  if (
    section.title.toLowerCase().includes(q) ||
    section.summary.toLowerCase().includes(q)
  ) {
    return true;
  }
  if (section.points?.some((p) => p.toLowerCase().includes(q))) return true;
  if (
    section.examples?.some(
      (ex) =>
        ex.quenya.toLowerCase().includes(q) || ex.pt.toLowerCase().includes(q)
    )
  ) {
    return true;
  }
  if (
    section.tables?.some(
      (t) =>
        t.headers.some((h) => h.toLowerCase().includes(q)) ||
        t.rows.some((r) => r.some((c) => c.toLowerCase().includes(q)))
    )
  ) {
    return true;
  }
  return false;
}

export default function GramaticaPage() {
  const { locale, strings } = useLanguage();
  const g = strings.grammar;
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const toggleSection = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const grammarGroups = useMemo(() => getGrammarGroups(locale), [locale]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim();
    const ql = q.toLowerCase();
    return grammarGroups
      .filter((grp) => selectedGroup === "all" || grp.id === selectedGroup)
      .map((group) => {
        const meta = localizeGrammarGroupMeta(group, locale);
        const groupMatches =
          Boolean(ql) &&
          (meta.title.toLowerCase().includes(ql) ||
            meta.subtitle.toLowerCase().includes(ql) ||
            meta.badge.toLowerCase().includes(ql));
        return {
          ...group,
          meta,
          sections: groupMatches
            ? group.sections
            : group.sections.filter((s) => matchesQuery(s, q)),
        };
      })
      .filter((group) => group.sections.length > 0);
  }, [grammarGroups, selectedGroup, searchQuery, locale]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-amber-900/15 bg-gradient-to-br from-[#10261e] via-[#153328] to-[#1a3d30] p-5 sm:p-7 text-stone-100 shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200 mb-2">
              <ScrollText className="h-3.5 w-3.5" />
              <span>{g.badge}</span>
            </div>
            <h1 className="font-elvish text-2xl sm:text-3xl font-bold tracking-wide text-amber-100">
              {g.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-stone-300">
              {g.subtitle}
            </p>
          </div>
          <Link
            href="/curso"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-amber-300/35 bg-amber-400/20 px-4 py-2.5 text-sm font-semibold text-amber-100 hover:bg-amber-400/30 transition"
          >
            <GraduationCap className="h-4 w-4" />
            <span>{g.goToCourse}</span>
          </Link>
        </div>

        <div className="mt-5 relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={g.searchPlaceholder}
            className="w-full rounded-xl border border-amber-300/25 bg-[#0c1d17]/80 py-2.5 pl-10 pr-4 text-sm text-stone-100 placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none"
          />
        </div>
      </section>

      <nav
        aria-label={g.filterAria}
        className="flex gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          onClick={() => setSelectedGroup("all")}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition border ${
            selectedGroup === "all"
              ? "border-emerald-700 bg-emerald-800 text-amber-100 shadow-sm"
              : "border-amber-900/15 bg-white/80 text-stone-700 hover:bg-amber-50"
          }`}
        >
          {g.allUnits}
        </button>
        {grammarGroups.map((group) => (
          <button
            key={group.id}
            type="button"
            onClick={() => setSelectedGroup(group.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition border ${
              selectedGroup === group.id
                ? "border-emerald-700 bg-emerald-800 text-amber-100 shadow-sm"
                : "border-amber-900/15 bg-white/80 text-stone-700 hover:bg-amber-50"
            }`}
          >
            {localizeGrammarGroupMeta(group, locale).badge}
          </button>
        ))}
      </nav>

      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-amber-900/15 bg-white/80 p-8 text-center text-stone-600">
          <BookOpen className="mx-auto h-8 w-8 text-stone-400 mb-2" />
          <p className="font-semibold text-stone-800">
            {g.emptyTitle} &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-sm mt-1">{g.emptyHint}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredGroups.map((group) => (
            <section key={group.id} className="space-y-4">
              <div className="rounded-2xl border border-amber-900/15 bg-[#f7f2e7] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                    <Sparkles className="h-3 w-3" />
                    {group.meta.badge}
                  </span>
                </div>
                <h2 className="mt-2 font-elvish text-xl sm:text-2xl font-bold text-emerald-950">
                  {group.meta.title}
                </h2>
                <p className="mt-1 text-sm text-stone-700">
                  {group.meta.subtitle}
                </p>

                {group.lessons.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.lessons.map((lesson) => (
                      <Link
                        key={lesson.id}
                        href={`/curso/${lesson.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800/25 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 transition"
                      >
                        <GraduationCap className="h-3.5 w-3.5 text-emerald-700" />
                        <span>
                          {group.meta.lessonLabels[lesson.id] ?? lesson.label}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {group.sections.map((section) => {
                  const isCollapsed = !!collapsedIds[section.id];
                  return (
                    <article
                      key={section.id}
                      className="rounded-2xl border border-amber-900/15 bg-white/90 shadow-sm overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSection(section.id)}
                        className="flex w-full items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-amber-50/60 transition"
                        aria-expanded={!isCollapsed}
                      >
                        <h3 className="text-base sm:text-lg font-bold text-stone-900">
                          {section.title}
                        </h3>
                        {isCollapsed ? (
                          <ChevronRight className="h-5 w-5 shrink-0 text-stone-500" />
                        ) : (
                          <ChevronDown className="h-5 w-5 shrink-0 text-stone-500" />
                        )}
                      </button>

                      {!isCollapsed && (
                        <div className="border-t border-amber-900/10 px-4 sm:px-5 py-4 space-y-3.5 text-sm text-stone-700">
                          <p className="leading-relaxed text-stone-800">
                            {section.summary}
                          </p>

                          {section.points && section.points.length > 0 && (
                            <ul className="space-y-2 pl-4 list-disc marker:text-emerald-700">
                              {section.points.map((point, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  {point}
                                </li>
                              ))}
                            </ul>
                          )}

                          {section.examples && section.examples.length > 0 && (
                            <div className="rounded-xl border border-emerald-900/15 bg-emerald-950/[0.03] p-3.5 space-y-2">
                              <div className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                                {g.examples}
                              </div>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {section.examples.map((ex, idx) => (
                                  <div
                                    key={idx}
                                    className="rounded-lg bg-white px-3 py-2 border border-amber-900/10"
                                  >
                                    <div className="font-semibold text-emerald-950">
                                      {ex.quenya}
                                    </div>
                                    <div className="text-xs text-stone-600">
                                      {ex.pt}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {section.tables &&
                            section.tables.map((table, tIdx) => (
                              <div
                                key={tIdx}
                                className="overflow-x-auto rounded-xl border border-amber-900/15"
                              >
                                <table className="w-full text-left text-xs sm:text-sm">
                                  <thead className="bg-[#10261e] text-amber-100">
                                    <tr>
                                      {table.headers.map((h, hIdx) => (
                                        <th
                                          key={hIdx}
                                          className="px-3 py-2.5 font-semibold whitespace-nowrap"
                                        >
                                          {h}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-amber-900/10 bg-white">
                                    {table.rows.map((row, rIdx) => (
                                      <tr
                                        key={rIdx}
                                        className="hover:bg-amber-50/50"
                                      >
                                        {row.map((cell, cIdx) => (
                                          <td
                                            key={cIdx}
                                            className={`px-3 py-2 whitespace-nowrap ${
                                              cIdx === 0
                                                ? "font-semibold text-stone-900"
                                                : "text-stone-700"
                                            }`}
                                          >
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <footer className="rounded-2xl border border-amber-900/15 bg-[#f7f2e7] p-5 text-xs sm:text-sm text-stone-700 space-y-1.5">
        <p className="font-bold text-stone-900">{g.creditsTitle}</p>
        <p>
          {g.creditsBodyBefore}{" "}
          <em>Atanquesta: A NeoQuenya Primer (v1.0)</em>
          {g.creditsBodyAfter} <strong>Tamas Ferencz</strong>.
        </p>
        <p>
          {g.licenceBefore}{" "}
          <a
            href={g.licenceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-800 underline hover:text-emerald-950"
          >
            {g.licenceLabel}
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
