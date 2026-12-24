import { NextResponse } from "next/server";
import { normalizeAudioSourceText } from "@/lib/audioHash";
import { getSql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      text?: unknown;
      context?: unknown;
      pagePath?: unknown;
      mode?: unknown;
      lessonId?: unknown;
      exerciseId?: unknown;
    } | null;

    const rawText = typeof body?.text === "string" ? body.text : "";
    const normalized = normalizeAudioSourceText(rawText);

    if (!normalized || normalized.length > 200) {
      return NextResponse.json(
        { ok: false, error: "Invalid audio report text." },
        { status: 400 }
      );
    }

    const sanitizeOpt = (val: unknown, maxLen: number): string | null => {
      if (typeof val !== "string") return null;
      const trimmed = val.trim();
      return trimmed ? trimmed.slice(0, maxLen) : null;
    };

    const context = sanitizeOpt(body?.context, 160);
    const pagePath = sanitizeOpt(body?.pagePath, 200);
    const mode = sanitizeOpt(body?.mode, 80);
    const lessonId = sanitizeOpt(body?.lessonId, 120);
    const exerciseId = sanitizeOpt(body?.exerciseId, 160);

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ ok: true, savedToDb: false });
    }

    const sql = getSql();
    await sql.query(
      `INSERT INTO audio_reports (source_text, context, page_path, mode, lesson_id, exercise_id, reported_count, status)
       VALUES ($1, $2, $3, $4, $5, $6, 1, 'open')
       ON CONFLICT (source_text) DO UPDATE
       SET reported_count = audio_reports.reported_count + 1,
           context = COALESCE(EXCLUDED.context, audio_reports.context),
           page_path = COALESCE(EXCLUDED.page_path, audio_reports.page_path),
           mode = COALESCE(EXCLUDED.mode, audio_reports.mode),
           lesson_id = COALESCE(EXCLUDED.lesson_id, audio_reports.lesson_id),
           exercise_id = COALESCE(EXCLUDED.exercise_id, audio_reports.exercise_id),
           status = 'open',
           updated_at = NOW()`,
      [normalized, context, pagePath, mode, lessonId, exerciseId]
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
