import { notFound } from "next/navigation";
import { lessonById, lessons } from "@/lib/lessons";
import { CoachScreen } from "@/components/CoachScreen";

export function generateStaticParams() {
  return lessons.map((lesson) => ({ lessonId: lesson.id }));
}

export default async function CoachPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = lessonById(lessonId);
  if (!lesson) notFound();
  return <CoachScreen lesson={lesson} />;
}
