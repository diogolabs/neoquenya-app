"use client";

import { useEffect, useState } from "react";
import { VolumeX, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { FINNISH_VOICE_MISSING_EVENT, preloadVoices } from "@/lib/audio";

export default function FinnishVoiceModal() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [dismissedForSession, setDismissedForSession] = useState(false);

  useEffect(() => {
    preloadVoices();

    const handleMissing = () => {
      if (!dismissedForSession) {
        setOpen(true);
      }
    };

    window.addEventListener(FINNISH_VOICE_MISSING_EVENT, handleMissing);
    return () => {
      window.removeEventListener(FINNISH_VOICE_MISSING_EVENT, handleMissing);
    };
  }, [dismissedForSession]);

  if (!open) return null;

  const isEn = locale === "en-GB";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="finnish-voice-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-amber-400/35 bg-[#fbf7ee] p-5 sm:p-6 text-stone-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 border border-amber-500/30">
              <VolumeX className="h-5 w-5" />
            </span>
            <h2
              id="finnish-voice-modal-title"
              className="font-elvish text-lg sm:text-xl font-bold text-emerald-950"
            >
              {isEn
                ? "Finnish Voice Required for Audio"
                : "Voz em Finlandês Necessária para o Áudio"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={isEn ? "Close" : "Fechar"}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/70 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-700">
          <p>
            {isEn
              ? "Your device or browser does not have the Finnish (fi-FI) text-to-speech voice installed. To prevent words from being spelled out letter by letter in Portuguese or Italian, audio only plays when a Finnish voice is available."
              : "Seu computador ou telefone não possui o pacote de voz em Finlandês (fi-FI) instalado. Para evitar que as palavras em Quenya sejam soletradas em português ou italiano, o áudio só funciona com a voz finlandesa instalada."}
          </p>

          <div className="rounded-xl border border-amber-900/15 bg-white p-3.5 space-y-2 text-xs sm:text-sm">
            <p className="font-bold text-emerald-950">
              {isEn ? "How to install Finnish (Suomi):" : "Como instalar o idioma Finlandês (Suomi):"}
            </p>
            <ul className="space-y-1.5 list-disc pl-4 marker:text-emerald-700">
              <li>
                <strong>Android:</strong>{" "}
                {isEn
                  ? "Settings → System / Accessibility → Text-to-speech output → Google Speech Services (gear icon) → Install voice data → Finnish (Suomi)."
                  : "Configurações → Acessibilidade (ou Idioma) → Saída de conversão de texto em voz → Serviços de voz do Google (engrenagem) → Instalar dados de voz → Finlandês (Suomi)."}
              </li>
              <li>
                <strong>Windows:</strong>{" "}
                {isEn
                  ? "Settings → Time & language → Speech → Add voices → Finnish (Finland)."
                  : "Configurações → Hora e idioma → Fala → Adicionar vozes → Finlandês (Finlândia)."}
              </li>
              <li>
                <strong>iPhone / Mac:</strong>{" "}
                {isEn
                  ? "Settings → Accessibility → Spoken Content → Voices → Finnish."
                  : "Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Finlandês."}
              </li>
              <li>
                <strong>Linux:</strong>{" "}
                {isEn
                  ? "Install speech-dispatcher and espeak-ng (or rhvoice / piper with a Finnish fi voice), e.g. sudo apt install speech-dispatcher espeak-ng, then restart the browser."
                  : "Instale speech-dispatcher e espeak-ng (com suporte a finlandês fi), ex.: sudo apt install speech-dispatcher espeak-ng, ou habilite uma voz finlandesa no sistema e reinicie o navegador."}
              </li>
            </ul>
            <p className="text-xs text-stone-500 pt-1">
              {isEn
                ? "After installing, reload this page."
                : "Após instalar o pacote de voz, recarregue esta página."}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setDismissedForSession(true);
              setOpen(false);
            }}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-stone-700 hover:bg-stone-100 transition"
          >
            {isEn ? "Don't show again this session" : "Não avisar nesta sessão"}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-xl bg-emerald-800 px-4 py-2 text-xs sm:text-sm font-semibold text-amber-100 hover:bg-emerald-900 transition"
          >
            {isEn ? "Got it" : "Entendi"}
          </button>
        </div>
      </div>
    </div>
  );
}
