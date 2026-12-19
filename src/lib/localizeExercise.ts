import type { Exercise } from "@/lib/curriculum";
import type { Locale } from "@/lib/i18n";
import { LESSON_EXERCISES_EN } from "@/data/lessonExercisesEn";
import { REVIEW_EXERCISES_EN } from "@/data/reviewExercisesEn";

export interface ExerciseTranslation {
  prompt: string;
  explanation: string;
  options?: string[];
  pairs?: string[];
  placeholder?: string;
}

const ALL_EXERCISES_EN: Record<string, ExerciseTranslation> = {
  ...LESSON_EXERCISES_EN,
  ...REVIEW_EXERCISES_EN,
};

export function localizeExercise(exercise: Exercise, locale: Locale): Exercise {
  if (locale !== "en-GB" || exercise.isDynamic) {
    return exercise;
  }

  const tr = ALL_EXERCISES_EN[exercise.id];
  if (!tr) {
    return exercise;
  }

  if (exercise.type === "matching") {
    const pairs =
      tr.pairs && tr.pairs.length === exercise.pairs.length
        ? exercise.pairs.map((p, i) => ({ quenya: p.quenya, pt: tr.pairs![i] }))
        : exercise.pairs;
    return {
      ...exercise,
      prompt: tr.prompt,
      explanation: tr.explanation,
      pairs,
    };
  }

  if (exercise.type === "multiple-choice" || exercise.type === "fill-blank") {
    const options =
      tr.options && tr.options.length === exercise.options.length
        ? tr.options
        : exercise.options;
    return {
      ...exercise,
      prompt: tr.prompt,
      explanation: tr.explanation,
      options,
    };
  }

  if (exercise.type === "listening") {
    const options =
      exercise.mode === "choice" &&
      exercise.options &&
      tr.options &&
      tr.options.length === exercise.options.length
        ? tr.options
        : exercise.options;
    return {
      ...exercise,
      prompt: tr.prompt,
      explanation: tr.explanation,
      options,
      placeholder: tr.placeholder ?? exercise.placeholder,
    };
  }

  if (exercise.type === "typing") {
    return {
      ...exercise,
      prompt: tr.prompt,
      explanation: tr.explanation,
      placeholder: tr.placeholder ?? exercise.placeholder,
    };
  }

  return {
    ...exercise,
    prompt: tr.prompt,
    explanation: tr.explanation,
  };
}

export function localizeExercises(
  exercises: Exercise[],
  locale: Locale
): Exercise[] {
  if (locale !== "en-GB") {
    return exercises;
  }
  return exercises.map((ex) => localizeExercise(ex, locale));
}
