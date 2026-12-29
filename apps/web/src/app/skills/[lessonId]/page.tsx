import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { skillByLessonId, skills } from "@/lib/skills";
import { SkillDetail } from "@/components/SkillDetail";
import { loadSkillRuns } from "@/lib/results";

export function generateStaticParams(): { lessonId: string }[] {
  return skills.map((skill) => ({ lessonId: skill.lesson.id }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ lessonId: string }> },
): Promise<Metadata> {
  const { lessonId } = await params;
  const skill = skillByLessonId(lessonId);
  if (!skill) return { title: "Skill not found · Koavo" };
  return { title: `${skill.lesson.title} · Koavo`, description: skill.lesson.youWillBeAbleTo };
}

export default async function SkillPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const skill = skillByLessonId(lessonId);
  if (!skill) notFound();

  const runs = await loadSkillRuns();
  const held = runs.find((run) => run.lessonId === lessonId && run.split === "held-back");
  const numbers = held ?? runs.find((run) => run.lessonId === lessonId);

  return (
    <>
      <SiteHeader />
      <SkillDetail skill={skill} {...(numbers === undefined ? {} : { numbers })} />
      <SiteFooter />
    </>
  );
}
