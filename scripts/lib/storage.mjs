import fs from "node:fs";
import path from "node:path";
import { uploadAudioToR2 } from "../../src/lib/r2.ts";

/**
 * Validates required storage env vars depending on whether AUDIO_OUTPUT_DIR is set.
 */
export function getMissingStorageEnvVars() {
  if (process.env.AUDIO_OUTPUT_DIR) {
    return [];
  }
  return [
    "R2_ACCOUNT_ID",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
    "R2_BUCKET_NAME",
  ].filter((v) => !process.env[v]);
}

/**
 * Saves an MP3 buffer either to AUDIO_OUTPUT_DIR (local/GitHub+jsDelivr) or Cloudflare R2.
 */
export async function saveAudioAsset({ key, body, contentType, rootDir }) {
  const outputDir = process.env.AUDIO_OUTPUT_DIR;
  if (outputDir) {
    const destPath = path.resolve(rootDir, outputDir, key);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, body);
    return;
  }

  await uploadAudioToR2({ key, body, contentType });
}
