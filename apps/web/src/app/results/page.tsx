import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { byKind, gateRows, grades, loadAnswerRuns, loadSkillRuns } from "@/lib/results";
import { ResultsView } from "@/components/ResultsView";

export const metadata = { title: "Results" };
export const dynamic = "force-static";

export default async function ResultsPage() {
  const skills = await loadSkillRuns();
  const answers = await loadAnswerRuns();
  const latestAnswers = answers[0];
  // Only the gate set is counted. The tune set chose the check wording, so
  // scoring ourselves on it would mean nothing.
  const gate = latestAnswers === undefined ? [] : gateRows(latestAnswers);
  const kinds = latestAnswers === undefined ? [] : byKind(latestAnswers);
  const marks = latestAnswers === undefined ? undefined : grades(latestAnswers);

  return (
    <>
      <SiteHeader />
      <ResultsView
        skills={skills}
        gate={gate}
        kinds={kinds}
        {...(marks === undefined ? {} : { marks })}
      />
      <SiteFooter />
    </>
  );
}
