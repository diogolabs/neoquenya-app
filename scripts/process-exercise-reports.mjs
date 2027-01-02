import { neon } from "@neondatabase/serverless";
import { loadEnvLocal } from "./lib/env.mjs";

loadEnvLocal(process.cwd());

if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const resolveMode = process.argv.includes("--resolve");

function formatTimestamp(ts) {
  if (!ts) return "unknown";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toISOString().replace("T", " ").slice(0, 19) + "Z";
}

const openReports = await sql.query(
  `SELECT id, exercise_id, lesson_id, mode, prompt, expected_answer, error_type, note, locale, reported_count, created_at, updated_at
   FROM exercise_reports
   WHERE status = 'open'
   ORDER BY reported_count DESC, updated_at DESC`
);

if (openReports.length === 0) {
  console.log("No open exercise reports found.");
  process.exit(0);
}

console.log(`Found ${openReports.length} open exercise report(s):`);
for (const row of openReports) {
  const errorTag = `[${(row.error_type || "other").toUpperCase()}]`;
  console.log(
    `  - [#${row.id}] ${errorTag} (${row.reported_count}x) [${row.mode}:${row.lesson_id}:${row.exercise_id}] (${row.locale}) (first: ${formatTimestamp(row.created_at)}, last: ${formatTimestamp(row.updated_at)})\n` +
      `    prompt: "${row.prompt}"\n` +
      `    expected: ${row.expected_answer ? `"${row.expected_answer}"` : "(none)"}` +
      (row.note ? `\n    note: "${row.note}"` : "")
  );
}

if (resolveMode) {
  await sql.query(
    `UPDATE exercise_reports SET status = 'resolved', updated_at = NOW() WHERE status = 'open'`
  );
  console.log("All open exercise reports marked as 'resolved'.");
}
