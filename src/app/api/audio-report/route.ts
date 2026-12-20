import { NextResponse } from "next/server";
import { normalizeAudioSourceText } from "@/lib/audioHash";
import { getSql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      text?: unknown;
      context?: unknown;
    } | null;

    const rawText = typeof body?.text === "string" ? body.text : "";
    const normalized = normalizeAudioSourceText(rawText);

    if (!normalized || normalized.length > 200) {
      return NextResponse.json(
        { ok: false, error: "Invalid audio report text." },
        { status: 400 }
      );
    }

    const context =
      typeof body?.context === "string" ? body.context.slice(0, 120) : null;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ ok: true, savedToDb: false });
    }

    const sql = getSql();
    await sql.query(
      `INSERT INTO audio_reports (source_text, context, reported_count, status)
       VALUES ($1, $2, 1, 'open')
       ON CONFLICT (source_text) DO UPDATE
       SET reported_count = audio_reports.reported_count + 1,
           context = COALESCE(EXCLUDED.context, audio_reports.context),
           status = 'open',
           updated_at = NOW()`,
      [normalized, context]
    );

    return NextResponse.json({ ok: true, savedToDb: true });
  } catch (error) {
    console.error("[audio-report]", error);
    return NextResponse.json(
      { ok: false, error: "Failed to record audio report." },
      { status: 500 }
    );
  }
}
