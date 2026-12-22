"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Heart,
  LogIn,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import BrandLogo from "@/components/BrandLogo";
import { useLanguage } from "@/components/LanguageProvider";
import { getFirebaseAuth } from "@/lib/firebase";

export default function LandingView() {
  const router = useRouter();
  const { user, loading, configured, signInWithGoogle } = useAuth();
  const { locale } = useLanguage();
  const isEn = locale === "en-GB";
  const [loggingIn, setLoggingIn] = useState(false);

  const handleGoogleLogin = async () => {
    setLoggingIn(true);
    try {
      await signInWithGoogle();
      if (getFirebaseAuth()?.currentUser) {
        router.push("/dicionario");
      }
    } catch {
      // Usuário fechou popup ou erro transitório de rede
    } finally {
      setLoggingIn(false);
    }
  };

  const highlights = isEn
    ? [
        {
          icon: BookOpen,
          title: "Eldamo Dictionary",
          desc: "8,000+ searchable Quenya entries with Portuguese & English glosses.",
        },
        {
          icon: GraduationCap,
          title: "Duolingo-Style Course",
          desc: "12 structured units, spaced repetition (SRS), streaks, and XP.",
        },
        {
          icon: Volume2,
          title: "Quenya Audio",
          desc: "Pronunciation audio for vocabulary and full sentences.",
        },
        {
          icon: Heart,
          title: "100% Free Forever",
          desc: "Built for the community — open, bilingual, and never paywalled.",
        },
      ]
    : [
        {
          icon: BookOpen,
          title: "Dicionário Eldamo",
          desc: "Mais de 8.000 verbetes em Quenya com busca rápida em português e inglês.",
        },
        {
          icon: GraduationCap,
          title: "Curso Estilo Duolingo",
          desc: "12 unidades progressivas, Revisão Inteligente (SRS), ofensiva e XP.",
        },
        {
          icon: Volume2,
          title: "Áudio em Quenya",
          desc: "Pronúncia em palavras e frases completas para treinar a escuta.",
        },
        {
          icon: Heart,
          title: "100% Gratuito",
          desc: "Feito para a comunidade — bilíngue, aberto e nunca será pago.",
        },
      ];

  const renderCtaButtons = (compact = false) => {
    if (!loading && user) {
      return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <Link
            href="/dicionario"
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm sm:text-base font-bold text-[#10261e] shadow-md hover:bg-amber-300 transition-all duration-200 hover:-translate-y-0.5"
          >
            <BookOpen className="h-4 w-4" />
            <span>{isEn ? "Open Dictionary" : "Ir para o Dicionário"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/curso"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-[#10261e]/90 px-6 py-3.5 text-sm sm:text-base font-semibold text-amber-100 hover:bg-[#17362b] transition-all duration-200 hover:-translate-y-0.5"
          >
            <GraduationCap className="h-4 w-4 text-amber-300" />
            <span>{isEn ? "Continue Course" : "Continuar Curso"}</span>
          </Link>
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        {configured && (
          <button
            type="button"
            disabled={loggingIn || loading}
            onClick={handleGoogleLogin}
            className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-amber-400 px-6 py-3.5 text-sm sm:text-base font-bold text-[#10261e] shadow-md hover:bg-amber-300 disabled:opacity-60 transition-all duration-200 hover:-translate-y-0.5"
          >
            <LogIn className="h-4 w-4" />
            <span>
              {loggingIn
                ? isEn
                  ? "Signing in..."
                  : "Entrando..."
                : isEn
                ? "Sign in with Google"
                : "Entrar com Google"}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        )}

        <Link
          href="/dicionario"
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
            compact
              ? "border border-emerald-900/20 bg-white text-emerald-950 hover:bg-emerald-50"
              : "border border-amber-300/40 bg-[#10261e]/90 text-amber-100 hover:bg-[#17362b]"
          }`}
        >
          <Compass className="h-4 w-4 text-amber-300" />
          <span>
            {isEn ? "Continue as Guest" : "Entrar como visitante"}
          </span>
        </Link>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-6">
      {/* Hero Section (HTML5 Semântico) */}
      <section
        aria-labelledby="landing-hero-title"
        className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-br from-[#10261e] via-[#153127] to-[#1a3a2e] p-5 sm:p-8 text-stone-100 shadow-lg"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/15 px-3.5 py-1 text-xs font-semibold text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {isEn
                  ? "Free · Bilingual PT/EN · Powered by Eldamo"
                  : "Gratuito · Bilíngue PT/EN · Baseado no Eldamo"}
              </span>
            </span>

            <span className="text-xs font-medium text-stone-300/90">
              neoquenya.diogolabs.dev.br
            </span>
          </div>

          <figure className="group relative overflow-hidden rounded-2xl border border-amber-300/35 bg-[#0b1b15] shadow-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/og-image.jpg"
              alt="Neo-Quenya — Dicionário e Curso Interativo: Venha aprender a língua dos elfos!"
              className="w-full aspect-[1200/630] object-cover transition-transform duration-500 group-hover:scale-[1.015]"
            />
            <figcaption className="sr-only">
              {isEn
                ? "Neo-Quenya — Dictionary and Interactive Course: Come learn the language of the Elves!"
                : "Neo-Quenya — Dicionário e Curso Interativo: Venha aprender a língua dos elfos!"}
            </figcaption>
          </figure>

          <div className="space-y-3 text-center">
            <h1 id="landing-hero-title" className="sr-only">
              Neo-Quenya — Dicionário e Curso Interativo
            </h1>
            {renderCtaButtons()}
            {!user && (
              <p className="text-xs text-stone-300/90">
                {isEn
                  ? "Sign in with Google to unlock the Course, Smart Review, and Leaderboard — or explore the Dictionary & Grammar as a guest."
                  : "Faça login com Google para liberar o Curso, Revisão Inteligente e Ranking — ou explore o Dicionário e a Gramática como visitante."}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Destaques Interativos */}
      <section
        aria-label={isEn ? "Platform highlights" : "Destaques da plataforma"}
        className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="group rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/50 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900/5 text-emerald-800 transition-colors group-hover:bg-amber-100 group-hover:text-amber-900">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-emerald-950">
                {item.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* Carta de Boas-vindas do Autor */}
      <article
        aria-labelledby="welcome-letter-heading"
        className="rounded-3xl border border-amber-900/15 bg-white p-6 sm:p-9 shadow-sm space-y-6"
      >
        <header className="flex items-center gap-3.5 border-b border-amber-900/10 pb-5">
          <BrandLogo className="h-12 w-12 shrink-0 shadow-sm" />
          <div>
            <h2
              id="welcome-letter-heading"
              className="font-elvish text-xl sm:text-2xl font-bold text-emerald-950"
            >
              Mára aurë, meldonyar!
            </h2>
            <p className="text-xs sm:text-sm font-medium text-amber-800">
              {isEn ? "(Good day, my friends!)" : "(Bom dia, meus amigos!)"}
            </p>
          </div>
        </header>

        {isEn ? (
          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-slate-700">
            <p className="font-medium text-emerald-950">
              I&apos;m happy to share that my free, bilingual Neo-Quenya course
              project is finally here!
            </p>

            <p>
              For anyone unfamiliar, Quenya is one of the languages Tolkien
              created for the Elves in <em>The Lord of the Rings</em> (if you
              haven&apos;t read the books or watched the films yet, I warmly
              recommend them!). Even in the films, several Elvish lines and
              songs — such as Aragorn&apos;s coronation song in the third film —
              are in Quenya.
            </p>

            <p>
              Neo-Quenya, on the other hand, is the Tolkien language
              community&apos;s effort to expand Quenya so it can be used for
              modern communication. Out of that effort came{" "}
              <strong className="text-emerald-900">Eldamo.org</strong>, a
              comprehensive lexicon compiling Tolkien&apos;s canonical words
              alongside community extensions.
            </p>

            <p>
              For many fans, the biggest barrier to Eldamo has always been the
              language: English. What you have here is a dictionary powered by
              Eldamo alongside an interactive Duolingo-style course — fully
              available in both Portuguese and English.
            </p>

            <p>
              I am by no means an expert — just an enthusiastic{" "}
              <em>Eldameldo</em> (friend of the Elves) who always dreamed of
              studying Quenya in an interactive course. Much of this MVP came to
              life through perseverance and Vibe Coding, built freely with the
              time and tools I had available.
            </p>

            <blockquote className="rounded-2xl border-l-4 border-amber-500 bg-amber-50/70 px-5 py-4 text-emerald-950 font-medium">
              Neo-Quenya is a site for everyone. It will never be paywalled.
              If server costs ever become an issue, the source code will be
              shared openly with the community. It is my gift to you: use it,
              enjoy it, and explore this wonderful language created by Tolkien
              and nurtured by a passionate community.
            </blockquote>

            <p className="font-semibold text-emerald-950">
              That&apos;s it — I hope you enjoy the course!
            </p>
            <p className="font-elvish text-lg font-bold text-emerald-900">
              Tenna tá! 🧝🏻‍♂️
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-slate-700">
            <p className="font-medium text-emerald-950">
              Gostaria de dizer que meu projeto de um curso de Neo-Quenya
              gratuito e bilíngue está saindo!
            </p>

            <p>
              Pra quem não sabe, ou não conhece, Quenya é uma das línguas que
              Tolkien construiu para os elfos da literatura de &ldquo;O Senhor
              dos Anéis&rdquo; (se você não conhece, por algum motivo, eu sugiro
              a leitura e os filmes). Inclusive, nos filmes, algumas das falas
              dos elfos ouvidas lá (e canções, como a de Aragorn no terceiro
              filme).
            </p>

            <p>
              O Neo-Quenya, por outro lado, é a tentativa da comunidade de fãs
              dos idiomas de Tolkien de produzir uma ampliação do Quenya que
              possa ser usada nos dias de hoje. Dessa iniciativa, surgiu o{" "}
              <strong className="text-emerald-900">Eldamo.org</strong>, um site
              que compilou as palavras canônicas (criadas pelo trabalho de
              Tolkien e atestadas por ele) e as palavras da comunidade (que no
              site perdem a qualidade de neologismos e ganham uma compreensão
              maior de seu papel ampliador no vocabulário).
            </p>

            <p>
              O problema pra muitos fãs é o idioma do Eldamo: Língua Inglesa.
              De fato, boa parte do material (senão tudo) do Neo-Quenya é em
              inglês, sendo o Eldamo sua maior compilação até hoje.
            </p>

            <p>
              O que vocês têm agora é um site com o dicionário aproveitado do
              Eldamo (e que será sempre atualizado por ele), bem como um curso
              estilo Duolingo para a prática do idioma. Além disso, tanto o
              dicionário quanto o curso estão totalmente em língua portuguesa —
              o que agora nos torna, praticamente, o maior site de Neo-Quenya em
              Língua Portuguesa do mundo.
            </p>

            <p>
              Longe de mim ser um especialista. Na verdade, eu sou um entusiasta
              tanto quanto outros Eldameldor (fãs e amigos dos Elfos), mas
              Quenya, pra mim, como aparece agora, na forma de um curso, é o que
              sempre sonhei (sério, dói ver que tem Valiriano no Duolingo, mas
              não Quenya). Também não sou o melhor dev do mundo (atualmente,
              tenho estudado pouco, inclusive), e admito que boa parte do
              trabalho só saiu quando comecei a aprender sobre Vibe Coding (não
              me julguem, boa parte da minha dificuldade vinha do TDAH em
              organizar código, sequência de sprints e como entregaria todo o MVP
              pra comunidade), mas também não era minha intenção que o projeto
              fosse remunerado, então usei o tempo e as ferramentas que tinha ao
              meu dispor pra entregar o webapp pra vocês.
            </p>

            <blockquote className="rounded-2xl border-l-4 border-amber-500 bg-amber-50/70 px-5 py-4 text-emerald-950 font-medium">
              Neo-Quenya hoje é um site pra todos. Nunca será pago. Se um dia
              os servidores onde ele está decidirem cobrar, o código será
              liberado para todos no meu Google Drive, no Github, onde quer que
              eu possa postar. Ele é fruto do que eu desejei como curso pra mim
              — e entrego o projeto com carinho pra comunidade. É meu pra vocês:
              usem, abusem e estudem essa língua maravilhosa criada por Tolkien
              e desenvolvida por uma comunidade apaixonada.
            </blockquote>

            <p className="font-semibold text-emerald-950">
              É isso. Espero que curtam o curso.
            </p>
            <p className="font-elvish text-lg font-bold text-emerald-900">
              Tenna tá! 🧝🏻‍♂️
            </p>
          </div>
        )}

        <footer className="border-t border-amber-900/10 pt-5">
          {renderCtaButtons(true)}
        </footer>
      </article>
    </div>
  );
}
