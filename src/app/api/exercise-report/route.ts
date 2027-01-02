import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

const VALID_ERROR_TYPES = new Set([
  "wrong_answer",
  "translation",
  "grammar",
  "typo",
  "other",
]);

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      exerciseId?: unknown;
      lessonId?: unknown;
      mode?: unknown;
      prompt?: unknown;
      expectedAnswer?: unknown;
      errorType?: unknown;
      note?: unknown;
      locale?: unknown;
    } | null;

    const exerciseId =
      typeof body?.exerciseId === "string"
        ? body.exerciseId.trim().slice(0, 160)
        : "";
    const lessonId =
      typeof body?.lessonId === "string"
        ? body.lessonId.trim().slice(0, 120)
        : "";
    const mode =
      typeof body?.mode === "string" ? body.mode.trim().slice(0, 40) : "lesson";
    const prompt =
      typeof body?.prompt === "string" ? body.prompt.trim().slice(0, 500) : "";
    const expectedAnswer =
      typeof body?.expectedAnswer === "string"
        ? body.expectedAnswer.trim().slice(0, 300)
        : null;
    const errorType =
      typeof body?.errorType === "string" &&
      VALID_ERROR_TYPES.has(body.errorType.trim())
        ? body.errorType.trim()
        : "other";
    const note =
      typeof body?.note === "string"
        ? body.note.trim().slice(0, 500) || null
        : null;
    const locale =
      typeof body?.locale === "string"
        ? body.locale.trim().slice(0, 16)
        : "pt-BR";

    if (!exerciseId || !lessonId || !prompt) {
      return NextResponse.json(
        { ok: false, error: "Invalid exercise report payload." },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ ok: true, savedToDb: false });
    }

    const sql = getSql();
    await sql.query(
      `INSERT INTO exercise_reports (
         exercise_id, lesson_id, mode, prompt, expected_answer, error_type, note, locale, reported_count, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1, 'open')
       ON CONFLICT (exercise_id, prompt) DO UPDATE
       SET reported_count = exercise_reports.reported_count + 1,
           lesson_id = EXCLUDED.lesson_id,
           mode = EXCLUDED.mode,
           expected_answer = COALESCE(EXCLUDED.expected_answer, exercise_reports.expected_answer),
           error_type = EXCLUDED.error_type,
           note = COALESCE(EXCLUDED.note, exercise_reports.note),
           locale = EXCLUDED.locale,
           status = 'open',
           updated_at = NOW()`,
      [
        exerciseId,
        lessonId,
        mode,
        prompt,
        expectedAnswer,
        errorType,
        note,
        locale,
      ]
    );

    return NextResponse.json({ ok: true, savedToDb: true });
  } catch (error) {
    console.error("[exercise-report]", error);
    return NextResponse.json(
      { ok: false, error: "Failed to record exercise report." },
      { status: 500 }
    );
  }
}
