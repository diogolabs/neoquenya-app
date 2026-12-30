import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type {
  TtsProvider,
  TtsSynthesizeInput,
  TtsSynthesizeResult,
} from "./provider";

const execFileAsync = promisify(execFile);

const FINNISH_ACRONYM_FIXES: Record<string, string> = {
  tul: "tule",
  stt: "stet",
  thl: "thel",
  hsl: "hesel",
  alv: "alvi",
  yle: "ylee",
  oy: "oi",
  ry: "ryy",
  ky: "kyy",
  ey: "eii",
  ay: "aii",
  ma: "maa",
  man: "maan",
  or: "oor",
};

/**
 * Converts Neo-Quenya text into Finnish-adapted orthography (v2.4 rules)
 * for clean pronunciation in Microsoft Edge neural Finnish voices (e.g. fi-FI-NooraNeural).
 */
export function quenyaToFinnishForEdge(text: string): string {
  if (!text) return "";

  const adapted = text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰*·/«»()[\]\-'’"]/g, "")
    .replace(/[āâ]/g, "á")
    .replace(/[ēê]/g, "é")
    .replace(/[īî]/g, "í")
    .replace(/[ōô]/g, "ó")
    .replace(/[ūû]/g, "ú")
    .replace(/χ/g, "ch")
    // Hiatos e tremas (antes da conversão geral de vogais)
    .replace(/ië(?=\s|$|[.,!?;:])/g, "ijee")
    .replace(/ië/g, "ije")
    .replace(/ie/g, "ije")
    .replace(/ëa|eä/g, "ea")
    .replace(/ëo/g, "eo")
    .replace(/ë(?=\s|$|[.,!?;:])/g, "ee")
    .replace(/ë/g, "e")
    .replace(/ï/g, "i")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    // Vogais longas -> vogais duplas no finlandês
    .replace(/á/g, "aa")
    .replace(/é/g, "ee")
    .replace(/í/g, "ii")
    .replace(/ó/g, "oo")
    .replace(/ú/g, "uu")
    // Consoantes e encontros do Quenya
    .replace(/ng/g, "ngg")
    .replace(/qu/g, "ku")
    .replace(/gw/g, "gu")
    .replace(/q/g, "k")
    .replace(/x/g, "ks")
    .replace(/ch/g, "kh")
    .replace(/c/g, "k")
    .replace(/y/g, "j")
    .replace(/hw/g, "hv")
    .replace(/w/g, "v")
    .replace(/þ/g, "s")
    .replace(/th/g, "s")
    .replace(/ñ/g, "n")
    .replace(/\s+/g, " ")
    .trim();

  return adapted
    .split(" ")
    .map((token) => {
      const m = token.match(/^([a-zäö]+)([.,!?;:]*)$/i);
      if (!m) return token;
      const replacement = FINNISH_ACRONYM_FIXES[m[1].toLowerCase()];
      return replacement ? `${replacement}${m[2]}` : token;
    })
    .join(" ");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class EdgeTtsProvider implements TtsProvider {
  readonly name = "edge-tts";

  async synthesize(input: TtsSynthesizeInput): Promise<TtsSynthesizeResult> {
    const speechText = quenyaToFinnishForEdge(input.text);
    if (!speechText) {
      throw new Error(`Empty speech text after normalization for "${input.text}"`);
    }

    const tmpFile = path.join(
      os.tmpdir(),
      `neoquenya-edge-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`
    );

    const maxAttempts = 3;
    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          await execFileAsync(
            "python3",
            [
              "-m",
              "edge_tts",
              "--voice",
              input.voiceId,
              "--text",
              speechText,
              "--write-media",
              tmpFile,
            ],
            { timeout: 30000 }
          );

          const audioBuffer = await fs.readFile(tmpFile);
          if (audioBuffer.length === 0) {
            throw new Error("edge_tts produced an empty MP3 file.");
          }

          return {
            audioBuffer,
            contentType: "audio/mpeg",
          };
        } catch (err) {
          if (attempt === maxAttempts) {
            throw err;
          }
          await sleep(400 * attempt);
        }
      }
      throw new Error("Edge TTS failed after maximum retry attempts.");
    } finally {
      await fs.unlink(tmpFile).catch(() => {});
    }
  }
}
