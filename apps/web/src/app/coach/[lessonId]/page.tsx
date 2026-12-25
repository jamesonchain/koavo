import { notFound } from "next/navigation";
import { lessonById, lessons } from "@/lib/lessons";
import { CodeCoach } from "@/components/CodeCoach";

export function generateStaticParams() {
  return lessons.map((lesson) => ({ lessonId: lesson.id }));
}

export default async function CoachPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = lessonById(lessonId);
  if (!lesson) notFound();
  if (lesson.source !== "code") {
    // The camera and screen layouts land on day 2 and day 3.
    return (
      <main className="mx-auto max-w-xl px-5 py-20">
        <h1 className="text-2xl font-semibold">{lesson.title}</h1>
        <p className="mt-3 text-ink-soft">This lesson is watched through the camera. That screen lands tomorrow.</p>
      </main>
    );
  }
  return <CodeCoach lesson={lesson} />;
}
