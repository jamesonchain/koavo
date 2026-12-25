import { notFound } from "next/navigation";
import { lessonById, lessons } from "@/lib/lessons";
import { CoachScreen } from "@/components/CoachScreen";

export function generateStaticParams() {
  return lessons.map((lesson) => ({ lessonId: lesson.id }));
}

export default async function CoachPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lessonId } = await params;
  const lesson = lessonById(lessonId);
  if (!lesson) notFound();
  const query = await searchParams;
  return <CoachScreen lesson={lesson} fromMemory={query.fromMemory === "1"} />;
}
