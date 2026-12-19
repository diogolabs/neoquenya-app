/**
 * Motor TTS offline baseado em Supertonic 3 (ONNX INT8) com voz feminina finlandesa (F1).
 * Executa 100% no navegador via onnxruntime-web (WASM) com cache persistente em OPFS
 * e fallback automático para Cache API (compatível com Safari/iOS).
 */

const ONNX_WASM_BASE =
  "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
const SUPERTONIC_OPFS_DIR = "supertonic-fi-f1-v1";
const SUPERTONIC_CACHE_NAME = "neoquenya-tts-supertonic-fi-f1-v1";
const LEGACY_PIPER_OPFS_DIR = "piper";

const INT8_BASE =
  "https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/resolve/main";
const STYLE_BASE = "https://huggingface.co/Supertone/supertonic-3/resolve/main";

export const ESTIMATED_TOTAL_BYTES = 145_100_000;

export type SupertonicJsonKey =
  | "tts.json"
  | "unicode_indexer.json"
  | "voice_F1.json";

type SupertonicAssetKey =
  | SupertonicJsonKey
  | "duration_predictor.int8.onnx"
  | "text_encoder.int8.onnx"
  | "vector_estimator.int8.onnx"
  | "vocoder.int8.onnx";

interface SupertonicAsset {
  readonly key: SupertonicAssetKey;
  readonly url: string;
  readonly minBytes: number;
  readonly kind: "json" | "onnx";
  readonly estimatedBytes: number;
}

export const SUPERTONIC_ASSETS: readonly SupertonicAsset[] = [
  {
    key: "tts.json",
    url: `${INT8_BASE}/tts.json`,
    minBytes: 1_000,
    kind: "json",
    estimatedBytes: 8_253,
  },
  {
    key: "unicode_indexer.json",
    url: `${STYLE_BASE}/onnx/unicode_indexer.json`,
    minBytes: 100_000,
    kind: "json",
    estimatedBytes: 277_676,
  },
  {
    key: "voice_F1.json",
    url: `${STYLE_BASE}/voice_styles/F1.json`,
    minBytes: 100_000,
    kind: "json",
    estimatedBytes: 292_046,
  },
  {
    key: "duration_predictor.int8.onnx",
    url: `${INT8_BASE}/duration_predictor.int8.onnx`,
    minBytes: 1_000_000,
    kind: "onnx",
    estimatedBytes: 3_700_147,
  },
  {
    key: "text_encoder.int8.onnx",
    url: `${INT8_BASE}/text_encoder.int8.onnx`,
    minBytes: 10_000_000,
    kind: "onnx",
    estimatedBytes: 36_416_150,
  },
  {
    key: "vector_estimator.int8.onnx",
    url: `${INT8_BASE}/vector_estimator.int8.onnx`,
    minBytes: 30_000_000,
    kind: "onnx",
    estimatedBytes: 78_400_833,
  },
  {
    key: "vocoder.int8.onnx",
    url: `${INT8_BASE}/vocoder.int8.onnx`,
    minBytes: 10_000_000,
    kind: "onnx",
    estimatedBytes: 25_991_073,
  },
] as const;

export interface SupertonicProgressEvent {
  state: "downloading" | "initializing";
  progress?: number;
  loadedBytes?: number;
  totalBytes?: number;
}

interface SupertonicConfig {
  ae: {
    sample_rate: number;
    base_chunk_size: number;
  };
  ttl: {
    chunk_compress_factor: number;
    latent_dim: number;
  };
}

interface VoiceStyleJson {
  style_ttl: {
    dims: number[];
    data: unknown[];
  };
  style_dp: {
    dims: number[];
    data: unknown[];
  };
}

type WritableOpfsFileHandle = FileSystemFileHandle & {
  createWritable?: () => Promise<{
    write: (data: Blob) => Promise<void>;
    close: () => Promise<void>;
    abort?: () => Promise<void>;
  }>;
};

type OrtModule = typeof import("onnxruntime-web/wasm");
type OrtSession = import("onnxruntime-web/wasm").InferenceSession;
type OrtTensor = import("onnxruntime-web/wasm").Tensor;

let legacyCleanupDone = false;
let enginePromise: Promise<SupertonicEngine> | null = null;
let resolvedEngine: SupertonicEngine | null = null;

/**
 * Normaliza o texto e o envolve nas tags de idioma do Supertonic 3 (<fi>...</fi>).
 */
export function preprocessSupertonicText(
  text: string,
  lang: string = "fi"
): string {
  const normalized = text
    .normalize("NFKD")
    .replace(/[–‑—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’´`]/g, "'")
    .replace(/[[\]|/#→←♥☆♡©\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return "";
  const punctuated = /[.!?;:,'")\]}…]$/.test(normalized)
    ? normalized
    : `${normalized}.`;
  return `<${lang}>${punctuated}</${lang}>`;
}

/**
 * Valida a integridade estrutural dos arquivos JSON de configuração do Supertonic 3.
 */
export async function isValidSupertonicJsonBlob(
  blob: Blob,
  key: SupertonicJsonKey
): Promise<boolean> {
  if (blob.size <= 50) return false;
  try {
    const parsed = JSON.parse(await blob.text()) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return false;

    if (key === "tts.json") {
      const ae = parsed.ae as Record<string, unknown> | undefined;
      const ttl = parsed.ttl as Record<string, unknown> | undefined;
      return (
        typeof ae?.sample_rate === "number" &&
        typeof ae?.base_chunk_size === "number" &&
        typeof ttl?.chunk_compress_factor === "number" &&
        typeof ttl?.latent_dim === "number"
      );
    }

    if (key === "unicode_indexer.json") {
      return Array.isArray(parsed) && parsed.length >= 256;
    }

    if (key === "voice_F1.json") {
      const styleTtl = parsed.style_ttl as Record<string, unknown> | undefined;
      const styleDp = parsed.style_dp as Record<string, unknown> | undefined;
      return (
        Array.isArray(styleTtl?.dims) &&
        Array.isArray(styleTtl?.data) &&
        Array.isArray(styleDp?.dims) &&
        Array.isArray(styleDp?.data)
      );
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Codifica amostras PCM float32 [-1, 1] em um arquivo WAV PCM 16-bit mono.
 */
export function encodePcm16Wav(
  audioData: Float32Array | number[],
  sampleRate: number
): ArrayBuffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = audioData.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < audioData.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, audioData[i] ?? 0));
    view.setInt16(
      offset,
      sample < 0 ? Math.round(sample * 32768) : Math.round(sample * 32767),
      true
    );
    offset += 2;
  }

  return buffer;
}

async function getOpfsRoot(): Promise<FileSystemDirectoryHandle | null> {
  if (
    typeof navigator === "undefined" ||
    !navigator.storage ||
    typeof navigator.storage.getDirectory !== "function"
  ) {
    return null;
  }
  try {
    return await navigator.storage.getDirectory();
  } catch {
    return null;
  }
}

async function getSupertonicOpfsDir(): Promise<FileSystemDirectoryHandle | null> {
  const root = await getOpfsRoot();
  if (!root) return null;
  try {
    return await root.getDirectoryHandle(SUPERTONIC_OPFS_DIR, { create: true });
  } catch {
    return null;
  }
}

async function cleanupLegacyPiperCache(): Promise<void> {
  if (legacyCleanupDone) return;
  legacyCleanupDone = true;
  const root = await getOpfsRoot();
  if (!root) return;
  try {
    await root.removeEntry(LEGACY_PIPER_OPFS_DIR, { recursive: true });
  } catch {
    // Diretório legado inexistente
  }
}

async function removeAssetFromStorage(asset: SupertonicAsset): Promise<void> {
  const dir = await getSupertonicOpfsDir();
  if (dir) {
    try {
      await dir.removeEntry(asset.key);
    } catch {
      // Arquivo inexistente
    }
  }
  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(SUPERTONIC_CACHE_NAME);
      await cache.delete(asset.url);
    } catch {
      // Cache API indisponível
    }
  }
}

async function isAssetBlobValid(
  asset: SupertonicAsset,
  blob: Blob
): Promise<boolean> {
  if (blob.size < asset.minBytes) return false;
  if (asset.kind === "json") {
    return isValidSupertonicJsonBlob(blob, asset.key as SupertonicJsonKey);
  }
  return true;
}

async function readAssetFromStorage(
  asset: SupertonicAsset
): Promise<Blob | null> {
  // 1) Tenta OPFS primeiro
  const dir = await getSupertonicOpfsDir();
  if (dir) {
    try {
      const handle = await dir.getFileHandle(asset.key);
      const file = await handle.getFile();
      if (await isAssetBlobValid(asset, file)) {
        return file;
      }
    } catch {
      // Não está no OPFS ou falhou leitura
    }
  }

  // 2) Fallback Cache API (ex.: Safari/iOS)
  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(SUPERTONIC_CACHE_NAME);
      const matched = await cache.match(asset.url);
      if (matched) {
        const blob = await matched.blob();
        if (await isAssetBlobValid(asset, blob)) {
          return blob;
        }
      }
    } catch {
      // Cache API indisponível
    }
  }

  await removeAssetFromStorage(asset);
  return null;
}

async function writeAssetToStorage(
  asset: SupertonicAsset,
  blob: Blob
): Promise<boolean> {
  // 1) Tenta gravação atômica aguardada no OPFS
  const dir = await getSupertonicOpfsDir();
  if (dir) {
    let writable:
      | {
          write: (data: Blob) => Promise<void>;
          close: () => Promise<void>;
          abort?: () => Promise<void>;
        }
      | undefined;
    try {
      const handle = (await dir.getFileHandle(asset.key, {
        create: true,
      })) as WritableOpfsFileHandle;
      if (typeof handle.createWritable === "function") {
        writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return true;
      }
      // Remove arquivo de 0 bytes em navegadores sem createWritable (Safari/WebKit)
      await dir.removeEntry(asset.key).catch(() => {});
    } catch {
      try {
        await writable?.abort?.();
      } catch {
        // Ignora erro ao abortar
      }
      await dir.removeEntry(asset.key).catch(() => {});
    }
  }

  // 2) Fallback Cache API
  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(SUPERTONIC_CACHE_NAME);
      const contentType =
        asset.kind === "json"
          ? "application/json"
          : "application/octet-stream";
      await cache.put(
        asset.url,
        new Response(blob, {
          headers: { "Content-Type": contentType },
        })
      );
      return true;
    } catch {
      // Falha de cota ou modo privado restrito
    }
  }

  return false;
}

export async function purgeSupertonicCache(): Promise<void> {
  const root = await getOpfsRoot();
  if (root) {
    try {
      await root.removeEntry(SUPERTONIC_OPFS_DIR, { recursive: true });
    } catch {
      // Diretório inexistente
    }
  }
  if (typeof caches !== "undefined") {
    try {
      await caches.delete(SUPERTONIC_CACHE_NAME);
    } catch {
      // Cache API indisponível
    }
  }
}

async function fetchAssetWithProgress(
  asset: SupertonicAsset,
  onChunk: (loaded: number, total: number) => void
): Promise<Blob> {
  const res = await fetch(asset.url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ao baixar ${asset.key}`);
  }
  const contentType =
    res.headers.get("Content-Type") ??
    (asset.kind === "json" ? "application/json" : "application/octet-stream");
  const total = Number(res.headers.get("Content-Length") ?? 0) || asset.estimatedBytes;
  const reader = res.body?.getReader();
  if (!reader) {
    const blob = await res.blob();
    onChunk(blob.size, Math.max(total, blob.size));
    return blob;
  }

  const chunks: BlobPart[] = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loaded += value.length;
      onChunk(loaded, Math.max(total, loaded));
    }
  }

  return new Blob(chunks, { type: contentType });
}

export async function hasAllSupertonicAssetsCached(): Promise<boolean> {
  const results = await Promise.all(
    SUPERTONIC_ASSETS.map((asset) => readAssetFromStorage(asset))
  );
  return results.every((blob) => blob !== null);
}

async function ensureSupertonicAssets(
  onProgress?: (event: SupertonicProgressEvent) => void
): Promise<Map<SupertonicAssetKey, Blob>> {
  void cleanupLegacyPiperCache();

  const cachedResults = await Promise.all(
    SUPERTONIC_ASSETS.map((asset) => readAssetFromStorage(asset))
  );
  const resolved = new Map<SupertonicAssetKey, Blob>();
  const missing: SupertonicAsset[] = [];

  for (let i = 0; i < SUPERTONIC_ASSETS.length; i += 1) {
    const asset = SUPERTONIC_ASSETS[i];
    const cached = cachedResults[i];
    if (cached) {
      resolved.set(asset.key, cached);
    } else {
      missing.push(asset);
    }
  }

  if (missing.length === 0) {
    return resolved;
  }

  const totalMissingBytes = missing.reduce(
    (sum, a) => sum + a.estimatedBytes,
    0
  );
  let completedBytes = 0;

  onProgress?.({
    state: "downloading",
    progress: 0,
    loadedBytes: 0,
    totalBytes: totalMissingBytes || ESTIMATED_TOTAL_BYTES,
  });

  // Baixa e grava sequencialmente para reduzir pico de memória RAM em celulares
  for (const asset of missing) {
    let lastAssetTotal = asset.estimatedBytes;
    const blob = await fetchAssetWithProgress(asset, (loaded, total) => {
      lastAssetTotal = total;
      const overallLoaded = completedBytes + loaded;
      const overallTotal = Math.max(
        totalMissingBytes,
        overallLoaded
      );
      const progress = Math.min(
        99,
        Math.round((overallLoaded / overallTotal) * 100)
      );
      onProgress?.({
        state: "downloading",
        progress,
        loadedBytes: overallLoaded,
        totalBytes: overallTotal,
      });
    });

    if (!(await isAssetBlobValid(asset, blob))) {
      throw new Error(`Arquivo inválido ou incompleto recebido: ${asset.key}`);
    }

    await writeAssetToStorage(asset, blob);
    resolved.set(asset.key, blob);
    completedBytes += Math.max(blob.size, lastAssetTotal);
  }

  return resolved;
}

function flattenNestedNumbers(input: unknown[]): number[] {
  const out: number[] = [];
  const stack: unknown[] = [input];
  while (stack.length > 0) {
    const current = stack.pop();
    if (Array.isArray(current)) {
      for (let i = current.length - 1; i >= 0; i -= 1) {
        stack.push(current[i]);
      }
    } else if (typeof current === "number") {
      out.push(current);
    }
  }
  return out;
}

function sampleStandardNormal(): number {
  const u1 = Math.max(1e-6, Math.random());
  const u2 = Math.random();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function disposeTensor(tensor: { dispose?: () => void } | undefined): void {
  try {
    tensor?.dispose?.();
  } catch {
    // Ignora falha ao liberar tensor já descartado
  }
}

export class SupertonicEngine {
  private readonly ort: OrtModule;
  private readonly cfgs: SupertonicConfig;
  private readonly indexer: number[];
  private readonly spaceTokenId: number;
  private readonly styleTtl: OrtTensor;
  private readonly styleDp: OrtTensor;
  private readonly dpOrt: OrtSession;
  private readonly textEncOrt: OrtSession;
  private readonly vectorEstOrt: OrtSession;
  private readonly vocoderOrt: OrtSession;

  constructor(params: {
    ort: OrtModule;
    cfgs: SupertonicConfig;
    indexer: number[];
    styleTtl: OrtTensor;
    styleDp: OrtTensor;
    dpOrt: OrtSession;
    textEncOrt: OrtSession;
    vectorEstOrt: OrtSession;
    vocoderOrt: OrtSession;
  }) {
    this.ort = params.ort;
    this.cfgs = params.cfgs;
    this.indexer = params.indexer;
    const spaceIdx = params.indexer[32];
    this.spaceTokenId =
      typeof spaceIdx === "number" && spaceIdx >= 0 ? spaceIdx : 0;
    this.styleTtl = params.styleTtl;
    this.styleDp = params.styleDp;
    this.dpOrt = params.dpOrt;
    this.textEncOrt = params.textEncOrt;
    this.vectorEstOrt = params.vectorEstOrt;
    this.vocoderOrt = params.vocoderOrt;
  }

  private encodeText(text: string): {
    textIdsTensor: OrtTensor;
    textMaskTensor: OrtTensor;
  } {
    const processed = preprocessSupertonicText(text, "fi");
    const ids: bigint[] = [];
    for (let i = 0; i < processed.length; i += 1) {
      const codePoint = processed.codePointAt(i) ?? 32;
      if (codePoint > 0xffff) {
        i += 1;
      }
      const mapped =
        codePoint < this.indexer.length ? this.indexer[codePoint] : -1;
      ids.push(
        BigInt(typeof mapped === "number" && mapped >= 0 ? mapped : this.spaceTokenId)
      );
    }

    const len = ids.length;
    const textIdsTensor = new this.ort.Tensor(
      "int64",
      new BigInt64Array(ids),
      [1, len]
    );
    const mask = new Float32Array(len).fill(1.0);
    const textMaskTensor = new this.ort.Tensor("float32", mask, [1, 1, len]);
    return { textIdsTensor, textMaskTensor };
  }

  async synthesize(
    text: string,
    options?: { speed?: number; totalStep?: number }
  ): Promise<Blob> {
    const speed = options?.speed ?? 1.0;
    const totalStep = options?.totalStep ?? 3;
    const sampleRate = this.cfgs.ae.sample_rate;
    const chunkSize =
      this.cfgs.ae.base_chunk_size * this.cfgs.ttl.chunk_compress_factor;
    const latentDimVal =
      this.cfgs.ttl.latent_dim * this.cfgs.ttl.chunk_compress_factor;

    const { textIdsTensor, textMaskTensor } = this.encodeText(text);
    let durationTensor: OrtTensor | undefined;
    let textEmb: OrtTensor | undefined;
    let latentMaskTensor: OrtTensor | undefined;
    let totalStepTensor: OrtTensor | undefined;
    let finalXtTensor: OrtTensor | undefined;
    let vocoderWavTensor: OrtTensor | undefined;

    try {
      const dpOutputs = await this.dpOrt.run({
        text_ids: textIdsTensor,
        style_dp: this.styleDp,
        text_mask: textMaskTensor,
      });
      durationTensor = dpOutputs.duration;
      const rawDuration = Number(durationTensor.data[0] ?? 0.5);
      const duration = Math.max(0.15, rawDuration / speed);

      const textEncOutputs = await this.textEncOrt.run({
        text_ids: textIdsTensor,
        style_ttl: this.styleTtl,
        text_mask: textMaskTensor,
      });
      textEmb = textEncOutputs.text_emb;

      const wavLenMax = Math.max(chunkSize, Math.floor(duration * sampleRate));
      const latentLen = Math.max(
        1,
        Math.floor((wavLenMax + chunkSize - 1) / chunkSize)
      );
      const latentSize = latentDimVal * latentLen;
      let xtFlat = new Float32Array(latentSize);
      for (let i = 0; i < latentSize; i += 1) {
        xtFlat[i] = sampleStandardNormal();
      }

      latentMaskTensor = new this.ort.Tensor(
        "float32",
        new Float32Array(latentLen).fill(1.0),
        [1, 1, latentLen]
      );
      totalStepTensor = new this.ort.Tensor(
        "float32",
        new Float32Array([totalStep]),
        [1]
      );

      for (let step = 0; step < totalStep; step += 1) {
        const currentStepTensor = new this.ort.Tensor(
          "float32",
          new Float32Array([step]),
          [1]
        );
        const xtTensor = new this.ort.Tensor("float32", xtFlat, [
          1,
          latentDimVal,
          latentLen,
        ]);
        let denoisedTensor: OrtTensor | undefined;
        try {
          const estOutputs = await this.vectorEstOrt.run({
            noisy_latent: xtTensor,
            text_emb: textEmb,
            style_ttl: this.styleTtl,
            latent_mask: latentMaskTensor,
            text_mask: textMaskTensor,
            current_step: currentStepTensor,
            total_step: totalStepTensor,
          });
          denoisedTensor = estOutputs.denoised_latent;
          xtFlat = new Float32Array(denoisedTensor.data as Float32Array);
        } finally {
          disposeTensor(denoisedTensor);
          disposeTensor(xtTensor);
          disposeTensor(currentStepTensor);
        }
      }

      finalXtTensor = new this.ort.Tensor("float32", xtFlat, [
        1,
        latentDimVal,
        latentLen,
      ]);
      const vocoderOutputs = await this.vocoderOrt.run({
        latent: finalXtTensor,
      });
      vocoderWavTensor = vocoderOutputs.wav_tts;
      const rawWav = vocoderWavTensor.data as Float32Array;
      const targetLen = Math.min(
        rawWav.length,
        Math.max(1, Math.floor(duration * sampleRate))
      );
      const trimmed = rawWav.subarray(0, targetLen);
      const wavBuffer = encodePcm16Wav(trimmed, sampleRate);
      return new Blob([wavBuffer], { type: "audio/wav" });
    } finally {
      disposeTensor(vocoderWavTensor);
      disposeTensor(finalXtTensor);
      disposeTensor(totalStepTensor);
      disposeTensor(latentMaskTensor);
      disposeTensor(textEmb);
      disposeTensor(durationTensor);
      disposeTensor(textMaskTensor);
      disposeTensor(textIdsTensor);
    }
  }
}

export async function createOrGetSupertonicEngine(
  onProgress?: (event: SupertonicProgressEvent) => void
): Promise<SupertonicEngine> {
  if (resolvedEngine) return resolvedEngine;
  if (enginePromise) return enginePromise;

  const task = (async () => {
    const assets = await ensureSupertonicAssets(onProgress);

    onProgress?.({ state: "initializing" });

    const ortModule = await import("onnxruntime-web/wasm");
    const ort = (ortModule.default || ortModule) as OrtModule;
    if (ort.env?.wasm) {
      ort.env.wasm.wasmPaths = ONNX_WASM_BASE;
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.simd = true;
    }

    const ttsJson = JSON.parse(
      await assets.get("tts.json")!.text()
    ) as SupertonicConfig;
    const indexer = JSON.parse(
      await assets.get("unicode_indexer.json")!.text()
    ) as number[];
    const voiceStyle = JSON.parse(
      await assets.get("voice_F1.json")!.text()
    ) as VoiceStyleJson;

    const styleTtlData = new Float32Array(
      flattenNestedNumbers(voiceStyle.style_ttl.data)
    );
    const styleDpData = new Float32Array(
      flattenNestedNumbers(voiceStyle.style_dp.data)
    );
    const styleTtl = new ort.Tensor(
      "float32",
      styleTtlData,
      voiceStyle.style_ttl.dims
    );
    const styleDp = new ort.Tensor(
      "float32",
      styleDpData,
      voiceStyle.style_dp.dims
    );

    const sessionOptions = {
      executionProviders: ["wasm"] as const,
      graphOptimizationLevel: "all" as const,
    };

    // Carrega sequencialmente para evitar pico excessivo de RAM em dispositivos móveis
    const dpOrt = await ort.InferenceSession.create(
      await assets.get("duration_predictor.int8.onnx")!.arrayBuffer(),
      sessionOptions
    );
    const textEncOrt = await ort.InferenceSession.create(
      await assets.get("text_encoder.int8.onnx")!.arrayBuffer(),
      sessionOptions
    );
    const vectorEstOrt = await ort.InferenceSession.create(
      await assets.get("vector_estimator.int8.onnx")!.arrayBuffer(),
      sessionOptions
    );
    const vocoderOrt = await ort.InferenceSession.create(
      await assets.get("vocoder.int8.onnx")!.arrayBuffer(),
      sessionOptions
    );

    const engine = new SupertonicEngine({
      ort,
      cfgs: ttsJson,
      indexer,
      styleTtl,
      styleDp,
      dpOrt,
      textEncOrt,
      vectorEstOrt,
      vocoderOrt,
    });
    resolvedEngine = engine;
    return engine;
  })();

  enginePromise = task;

  try {
    return await task;
  } catch (error) {
    if (enginePromise === task) {
      enginePromise = null;
    }
    resolvedEngine = null;
    throw error;
  }
}

export async function resetSupertonicEngine(
  purgeCache: boolean = false
): Promise<void> {
  enginePromise = null;
  resolvedEngine = null;
  if (purgeCache) {
    await purgeSupertonicCache();
  }
}
