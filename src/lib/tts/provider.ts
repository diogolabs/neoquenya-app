import type { AudioAssetType } from "@/lib/audioHash";

export interface TtsSynthesizeInput {
  text: string;
  ipa: string;
  voiceId: string;
  audioType: AudioAssetType;
}

export interface TtsSynthesizeResult {
  audioBuffer: Buffer;
  contentType: string;
}

export interface TtsProvider {
  readonly name: string;
  synthesize(input: TtsSynthesizeInput): Promise<TtsSynthesizeResult>;
}
