"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  getTtsVoiceProfile,
  setTtsVoiceProfile,
  TTS_VOICE_CHANGE_EVENT,
  type TtsVoiceProfile,
} from "@/lib/audio";

export default function TtsVoiceToggle() {
  const { locale } = useLanguage();
  const [profile, setProfile] = useState<TtsVoiceProfile>("fi");

  useEffect(() => {
    setProfile(getTtsVoiceProfile());

    const handleChange = (event: Event) => {
      const next = (event as CustomEvent<TtsVoiceProfile>).detail;
      if (next === "fi" || next === "pt-BR") {
        setProfile(next);
      } else {
        setProfile(getTtsVoiceProfile());
      }
    };

    window.addEventListener(TTS_VOICE_CHANGE_EVENT, handleChange);
    return () => {
      window.removeEventListener(TTS_VOICE_CHANGE_EVENT, handleChange);
    };
  }, []);

  const toggleProfile = () => {
    const next: TtsVoiceProfile = profile === "fi" ? "pt-BR" : "fi";
    setProfile(next);
    setTtsVoiceProfile(next);
  };

  const isEn = locale === "en-GB";
  const title =
    profile === "fi"
      ? isEn
        ? "TTS Voice: Finnish (click to switch to Brazilian Portuguese)"
        : "Voz TTS: Finlandês (clique para mudar para Português BR)"
      : isEn
        ? "TTS Voice: Brazilian Portuguese (click to switch to Finnish)"
        : "Voz TTS: Português BR (clique para mudar para Finlandês)";

  return (
    <button
      type="button"
      onClick={toggleProfile}
      title={title}
      aria-label={title}
      className="inline-flex items-center gap-1 rounded-lg border border-amber-300/30 bg-white/10 px-2 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-white/20 transition"
    >
      <Volume2 className="h-3.5 w-3.5 text-amber-300" />
      <span>{profile === "fi" ? "FI" : "PT-BR"}</span>
    </button>
  );
}
