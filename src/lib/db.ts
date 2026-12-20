import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let cachedSql: NeonQueryFunction<false, false> | null = null;

/**
 * Returns a cached Neon serverless SQL client using DATABASE_URL.
 */
export function getSql(): NeonQueryFunction<false, false> {
  if (cachedSql) return cachedSql;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. Configure it in .env.local or environment variables."
    );
  }

  cachedSql = neon(databaseUrl);
  return cachedSql;
}
