import type {
  TtsProvider,
  TtsSynthesizeInput,
  TtsSynthesizeResult,
} from "./provider";

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function extractVoiceLang(voiceId: string): string {
  const match = voiceId.trim().match(/^([a-z]{2,3}-[A-Z]{2})-/);
  return match ? match[1] : "fi-FI";
}

function tokenizeWordsAndSeparators(str: string): {
  tokens: string[];
  words: string[];
} {
  const tokens: string[] = [];
  const words: string[] = [];
  const regex = /([^\s.,!?;:"«»—–]+)|([\s.,!?;:"«»—–]+)/g;
  for (const m of str.matchAll(regex)) {
    if (m[1]) {
      tokens.push(m[1]);
      words.push(m[1]);
    } else if (m[2]) {
      tokens.push(m[2]);
    }
  }
  return { tokens, words };
}

export function buildAzureSsml(input: {
  text: string;
  ipa: string;
  voiceId: string;
}): string {
  const lang = extractVoiceLang(input.voiceId);
  const textParts = tokenizeWordsAndSeparators(input.text);
  const ipaParts = tokenizeWordsAndSeparators(input.ipa);

  let bodyXml: string;
  if (
    textParts.words.length > 1 &&
    textParts.words.length === ipaParts.words.length
  ) {
    let wordIdx = 0;
    bodyXml = textParts.tokens
      .map((tok) => {
        if (/^[\s.,!?;:"«»—–]+$/.test(tok)) {
          return escapeXml(tok);
        }
        const wordIpa = ipaParts.words[wordIdx++];
        return `<phoneme alphabet="ipa" ph="${escapeXml(wordIpa)}">${escapeXml(
          tok
        )}</phoneme>`;
      })
      .join("");
  } else {
    bodyXml = `<phoneme alphabet="ipa" ph="${escapeXml(
      input.ipa
    )}">${escapeXml(input.text)}</phoneme>`;
  }

  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${escapeXml(
    lang
  )}"><voice name="${escapeXml(input.voiceId)}">${bodyXml}</voice></speak>`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class AzureTtsProvider implements TtsProvider {
  readonly name = "azure-speech";
  private readonly key: string;
  private readonly region: string;
  private readonly outputFormat: string;

  constructor(options?: {
    key?: string;
    region?: string;
    outputFormat?: string;
  }) {
    this.key = options?.key ?? process.env.AZURE_SPEECH_KEY ?? "";
    this.region = options?.region ?? process.env.AZURE_SPEECH_REGION ?? "";
    this.outputFormat =
      options?.outputFormat ??
      process.env.AZURE_SPEECH_OUTPUT_FORMAT ??
      "audio-24khz-48kbitrate-mono-mp3";

    if (!this.key || !this.region) {
      throw new Error(
        "AZURE_SPEECH_KEY and AZURE_SPEECH_REGION must be configured."
      );
    }
  }

  async synthesize(input: TtsSynthesizeInput): Promise<TtsSynthesizeResult> {
    const ssml = buildAzureSsml({
      text: input.text,
      ipa: input.ipa,
      voiceId: input.voiceId,
    });

    const url = `https://${this.region}.tts.speech.microsoft.com/cognitiveservices/v1`;
    const maxAttempts = 4;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": this.key,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": this.outputFormat,
          "User-Agent": "neoquenya-audio-pipeline/1.0",
        },
        body: ssml,
      });

      if (response.ok) {
        const arrayBuf = await response.arrayBuffer();
        return {
          audioBuffer: Buffer.from(arrayBuf),
          contentType: "audio/mpeg",
        };
      }

      const isRetryable = response.status === 429 || response.status >= 500;
      const errBody = await response.text().catch(() => "");

      if (!isRetryable || attempt === maxAttempts) {
        throw new Error(
          `Azure TTS failed (${response.status}): ${errBody || response.statusText}`
        );
      }

      const retryAfterSec = Number(response.headers.get("Retry-After"));
      const delayMs =
        Number.isFinite(retryAfterSec) && retryAfterSec > 0
          ? retryAfterSec * 1000
          : 500 * Math.pow(2, attempt - 1);

      await sleep(delayMs);
    }

    throw new Error("Azure TTS failed after maximum retry attempts.");
  }
}
