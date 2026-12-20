import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { loadEnvLocal } from "./lib/env.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const MIGRATIONS_DIR = path.join(ROOT, "db", "migrations");

loadEnvLocal(ROOT);

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");

function splitSqlStatements(sqlText) {
  const withoutLineComments = sqlText
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  return withoutLineComments
    .split(";")
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0);
}

async function main() {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    console.log("No migrations directory found at db/migrations.");
    return;
  }

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  if (files.length === 0) {
    console.log("No .sql migration files found.");
    return;
  }

  if (dryRun) {
    console.log("[dry-run] Migrations found in db/migrations/:");
    for (const file of files) {
      const sqlText = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
      const statements = splitSqlStatements(sqlText);
      console.log(`  - ${file} (${statements.length} SQL statements)`);
    }
    return;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error(
      "ERROR: DATABASE_URL is not set. Configure it in .env.local or environment variables."
    );
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  await sql.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const appliedRows = await sql.query(
    "SELECT filename FROM schema_migrations ORDER BY filename ASC"
  );
  const appliedSet = new Set(appliedRows.map((row) => row.filename));

  let appliedCount = 0;
  for (const file of files) {
    if (appliedSet.has(file)) {
      console.log(`Skipping already applied migration: ${file}`);
      continue;
    }

    const sqlText = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
    const statements = splitSqlStatements(sqlText);

    const queries = statements.map((stmt) => sql.query(stmt));
    queries.push(
      sql.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [file])
    );

    await sql.transaction(queries);
    console.log(`Applied migration: ${file} (${statements.length} statements)`);
    appliedCount += 1;
  }

  console.log(
    appliedCount === 0
      ? "All migrations are already up to date."
      : `Done. Applied ${appliedCount} migration(s).`
  );
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
