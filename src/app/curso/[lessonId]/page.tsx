import { notFound } from "next/navigation";
import LessonPlayer from "@/components/LessonPlayer";
import { getLessonById, LESSONS } from "@/data/lessons";

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({
    lessonId: lesson.id,
  }));
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);

  if (!lesson) {
    notFound();
  }

  return <LessonPlayer lesson={lesson} />;
}
