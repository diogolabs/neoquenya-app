import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { loadEnvLocal } from "./lib/env.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const MANIFEST_PATH = path.join(ROOT, "public", "data", "audio-manifest.json");

loadEnvLocal(ROOT);

const dryRun = process.argv.slice(2).includes("--dry-run");

async function main() {
  if (dryRun) {
    if (!process.env.DATABASE_URL) {
      console.log(
        "[dry-run] DATABASE_URL not set; skipping Neon query. Manifest path:",
        MANIFEST_PATH
      );
      return;
    }

    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql.query(
      "SELECT COUNT(*)::int AS count FROM audio_assets WHERE status = 'ready'"
    );
    console.log(
      `[dry-run] Ready audio_assets in Neon: ${rows[0]?.count ?? 0} -> ${MANIFEST_PATH}`
    );
    return;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is not set.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const rows = await sql.query(
    `SELECT text_hash, r2_key, version
     FROM audio_assets
     WHERE status = 'ready'
     ORDER BY id ASC`
  );

  const items = {};
  for (const row of rows) {
    items[row.text_hash] = {
      k: row.r2_key,
      v: Number(row.version) || 1,
    };
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    baseUrl: (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "").replace(/\/+$/, ""),
    items,
  };

  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest), "utf8");
  console.log(
    `Exported ${rows.length} ready audio asset(s) to ${MANIFEST_PATH}`
  );
}

main().catch((err) => {
  console.error("Failed to export audio manifest:", err);
  process.exit(1);
});
