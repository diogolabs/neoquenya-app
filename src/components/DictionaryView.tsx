"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookMarked,
  ExternalLink,
  Search,
  Sparkles,
  Star,
  Volume2,
  X,
} from "lucide-react";
import { speakQuenya } from "@/lib/audio";
import {
  formatSpeechPt,
  getEldamoUrl,
  LangFilter,
  LexiconEntry,
  LexiconMeta,
  searchAndRankLexicon,
  SpeechFilter,
} from "@/lib/lexicon";
import { notifyDataChanged } from "@/lib/cloudSync";

const PAGE_SIZE = 48;
const FAVORITES_KEY = "neoquenya:favorites:v1";

const SPEECH_OPTIONS: { value: SpeechFilter; label: string }[] = [
  { value: "all", label: "Todas as classes" },
  { value: "n", label: "Substantivo" },
  { value: "vb", label: "Verbo" },
  { value: "adj", label: "Adjetivo" },
  { value: "adv", label: "Advérbio" },
  { value: "pron", label: "Pronome" },
  { value: "prep", label: "Preposição" },
  { value: "phrase", label: "Frase / Expressão" },
  { value: "affix", label: "Prefixo / Sufixo" },
  { value: "name", label: "Nomes Próprios" },
];

export default function DictionaryView() {
  const [entries, setEntries] = useState<LexiconEntry[]>([]);
  const [meta, setMeta] = useState<LexiconMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [langFilter, setLangFilter] = useState<LangFilter>("all");
  const [speechFilter, setSpeechFilter] = useState<SpeechFilter>("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [hideDeprecated, setHideDeprecated] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<LexiconEntry | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFavorites(new Set(parsed));
        }
      }
    } catch {
      // Ignora erro de localStorage indisponível
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadLexicon() {
      try {
        const [lexRes, metaRes] = await Promise.all([
          fetch("/data/lexicon.json"),
          fetch("/data/lexicon-meta.json"),
        ]);
        if (!lexRes.ok) {
          throw new Error("Não foi possível carregar o léxico.");
        }
        const lexData: LexiconEntry[] = await lexRes.json();
        const metaData: LexiconMeta | null = metaRes.ok
          ? await metaRes.json()
          : null;
        if (active) {
          setEntries(lexData);
          setMeta(metaData);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Erro ao carregar o dicionário."
          );
          setLoading(false);
        }
      }
    }
    loadLexicon();
    return () => {
      active = false;
    };
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
        notifyDataChanged();
      } catch {
        // Ignora erro de escrita
      }
      return next;
    });
  };

  const results = useMemo(() => {
    return searchAndRankLexicon(entries, query, {
      langFilter,
      speechFilter,
      onlyFavorites,
      hideDeprecated,
      favorites,
    });
  }, [entries, query, langFilter, speechFilter, onlyFavorites, hideDeprecated, favorites]);

  const visibleResults = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount]
  );

  // Reinicia paginação quando filtros mudam
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, langFilter, speechFilter, onlyFavorites, hideDeprecated]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho da seção */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-emerald-950">
              Dicionário de Quenya &amp; Neo-Quenya
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Busque por palavras em Quenya/Neo-Quenya (sem precisar digitar
              acentos) ou pelo significado em inglês.
            </p>
          </div>
          {meta && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-800 border border-emerald-200">
                {meta.totalEntries.toLocaleString("pt-BR")} verbetes
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                Eldamo v{meta.eldamoVersion}
              </span>
            </div>
          )}
        </div>

        {/* Barra de busca */}
        <div className="mt-4 relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: elen, estrela, star, namárië, mat-, alcar..."
            aria-label="Buscar no dicionário"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-10 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filtros */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {/* Tipo: Todas / Q. / NQ. */}
          <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-medium">
            {(
              [
                { id: "all", label: "Todas" },
                { id: "q", label: "Atestadas (Q.)" },
                { id: "nq", label: "Neo-Quenya (ᴺQ.)" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLangFilter(tab.id)}
                className={`rounded-lg px-2 sm:px-3 py-2 sm:py-1.5 text-center transition ${
                  langFilter === tab.id
                    ? "bg-emerald-700 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Classe gramatical */}
          <select
            value={speechFilter}
            onChange={(e) => setSpeechFilter(e.target.value as SpeechFilter)}
            aria-label="Filtrar por classe gramatical"
            className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-3 py-2.5 sm:py-2 text-xs font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
          >
            {SPEECH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Favoritos */}
          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              onlyFavorites
                ? "border-amber-400 bg-amber-50 text-amber-800"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                onlyFavorites ? "fill-amber-400 text-amber-500" : ""
              }`}
            />
            <span>Favoritos ({favorites.size})</span>
          </button>

          {/* Ocultar obsoletas/desaconselhadas */}
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-slate-600 select-none">
            <input
              type="checkbox"
              checked={hideDeprecated}
              onChange={(e) => setHideDeprecated(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>Ocultar formas desaconselhadas (⚠️)</span>
          </label>
        </div>
      </section>

      {/* Estados de carregamento / erro */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Carregando léxico do Eldamo...
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Resultados */}
      {!loading && !error && (
        <>
          <div className="flex items-center justify-between px-1 text-xs text-slate-500">
            <span>
              Exibindo <strong>{visibleResults.length}</strong> de{" "}
              <strong>{results.length.toLocaleString("pt-BR")}</strong>{" "}
              resultados
            </span>
            {onlyFavorites && results.length === 0 && (
              <span>Toque na estrela de qualquer palavra para salvá-la.</span>
            )}
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <BookMarked className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                Nenhuma palavra encontrada
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Tente buscar sem acentos ou limpar os filtros selecionados.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleResults.map((entry) => {
                const isFav = favorites.has(entry.id);
                return (
                  <article
                    key={entry.id}
                    onClick={() => setSelected(entry)}
                    className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-500/50 hover:shadow-md flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h2 className="text-lg font-bold text-emerald-950 group-hover:text-emerald-700">
                            {entry.word}
                          </h2>
                          {entry.mark && (
                            <span
                              title="Marcador de confiabilidade do Eldamo"
                              className="text-xs font-mono text-slate-500"
                            >
                              {entry.mark}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(entry.id);
                          }}
                          aria-label={
                            isFav
                              ? "Remover dos favoritos"
                              : "Adicionar aos favoritos"
                          }
                          className="rounded-lg p-1 text-slate-400 hover:bg-amber-50 hover:text-amber-500"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              isFav ? "fill-amber-400 text-amber-500" : ""
                            }`}
                          />
                        </button>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            entry.lang === "q"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-indigo-100 text-indigo-800"
                          }`}
                        >
                          {entry.lang === "q" ? "Q. Atestada" : "ᴺQ. Neo-Quenya"}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {formatSpeechPt(entry.speech)}
                        </span>
                        {entry.deprecated && (
                          <span
                            title="Forma desaconselhada para Neo-Quenya no Eldamo"
                            className="inline-flex items-center gap-0.5 rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800"
                          >
                            <AlertTriangle className="h-3 w-3" />
                            <span>⚠️</span>
                          </span>
                        )}
                      </div>

                      <p className="mt-2.5 text-sm text-slate-700 line-clamp-2">
                        “{entry.gloss}”
                      </p>
                    </div>

                    {entry.stem && (
                      <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
                        Radical: <span className="font-medium">{entry.stem}</span>
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {visibleResults.length < results.length && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-xl border border-emerald-700 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition"
              >
                Carregar mais palavras (
                {(results.length - visibleResults.length).toLocaleString("pt-BR")}{" "}
                restantes)
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal de detalhes do verbete */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full sm:max-w-xl overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-2xl font-bold text-emerald-950">
                    {selected.word}
                  </h3>
                  {selected.mark && (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-600">
                      {selected.mark}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => speakQuenya(selected.word)}
                    aria-label="Ouvir pronúncia aproximada"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Ouvir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakQuenya(selected.word, { slow: true })}
                    aria-label="Ouvir devagar"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    🐢
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                      selected.lang === "q"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-indigo-100 text-indigo-800"
                    }`}
                  >
                    {selected.lang === "q"
                      ? "Quenya Atestada (Q.)"
                      : "Neo-Quenya (ᴺQ.)"}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {formatSpeechPt(selected.speech)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fechar detalhes"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selected.deprecated && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  O Eldamo marca esta forma como{" "}
                  <strong>desaconselhada (⚠️)</strong> para escrita moderna em
                  Neo-Quenya (geralmente substituída por uma forma mais tardia
                  ou revisada).
                </span>
              </div>
            )}

            <div className="mt-4 space-y-4 text-sm">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Significado (Glosa original)
                </h4>
                <p className="mt-1 text-base font-medium text-slate-900">
                  “{selected.gloss}”
                </p>
              </div>

              {selected.stem && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Radical / Tema
                  </h4>
                  <p className="mt-1 font-medium text-slate-800">
                    {selected.stem}
                  </p>
                </div>
              )}

              {selected.created && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Autoria do Neologismo
                  </h4>
                  <p className="mt-1 flex items-center gap-1.5 text-slate-700">
                    <Sparkles className="h-4 w-4 text-indigo-500" />
                    <span>{selected.created}</span>
                  </p>
                </div>
              )}

              {selected.roots && selected.roots.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Etimologia / Elementos
                  </h4>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selected.roots.map((r) => (
                      <span
                        key={r}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selected.notes && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Notas Linguísticas (Eldamo)
                  </h4>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {selected.notes}
                  </p>
                </div>
              )}

              {selected.refs && selected.refs.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Referências
                  </h4>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selected.refs.map((ref) => (
                      <span
                        key={ref}
                        className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-mono text-emerald-800"
                      >
                        {ref}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => toggleFavorite(selected.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Star
                  className={`h-4 w-4 ${
                    favorites.has(selected.id)
                      ? "fill-amber-400 text-amber-500"
                      : ""
                  }`}
                />
                <span>
                  {favorites.has(selected.id)
                    ? "Salva nos favoritos"
                    : "Salvar nos favoritos"}
                </span>
              </button>

              <a
                href={getEldamoUrl(selected)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <span>Ver no Eldamo</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
