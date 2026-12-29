import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { byKind, gateRows, grades, loadAnswerRuns, loadSkillRuns } from "@/lib/results";

export const metadata = { title: "Results" };
export const dynamic = "force-static";

function percent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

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
      <main id="main" className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-slab-sm text-chalk">Results</h1>
      <p className="mt-3 max-w-2xl text-chalk-dim">
        How well Koavo actually sees work and answers questions. These numbers come from running the code over
        labelled samples. Weak numbers are published too. Where a thing has not been measured, this page says so
        rather than guessing.
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Does it give right answers?</h2>
        <p className="mt-1 text-sm text-chalk-dim">
          Questions asked about a screenshot, through the real answer path. Whether an answer is right is a
          judgement, so a person grades every one by hand. Nothing here is self scored.
        </p>

        {latestAnswers === undefined || gate.length === 0 ? (
          <p className="mt-4 rounded-workbench border border-board-edge p-5 text-sm text-chalk-dim">
            Not measured yet.
          </p>
        ) : (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">Questions asked</dt>
                <dd className="text-2xl font-semibold">{gate.length}</dd>
              </div>
              <div className="rounded-workbench border border-pass/40 bg-pass-soft p-4">
                <dt className="text-sm text-chalk-dim">Right</dt>
                <dd className="text-2xl font-semibold text-pass">{marks?.right ?? 0}</dd>
              </div>
              <div className="rounded-workbench border border-again bg-again-soft p-4">
                <dt className="text-sm text-chalk-dim">Wrong, and confident</dt>
                <dd className="text-2xl font-semibold text-again">{marks?.wrong ?? 0}</dd>
              </div>
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">Said it was not sure</dt>
                <dd className="text-2xl font-semibold">{marks?.unsure ?? 0}</dd>
              </div>
            </dl>

            {marks !== undefined && marks.wrong > 0 && (
              <p className="mt-4 rounded-workbench border border-again bg-again-soft p-4 text-sm">
                <strong className="font-semibold text-again">This misses the bar.</strong>{" "}
                {marks.wrong} confident wrong answers out of {marks.total} is{" "}
                <strong className="font-semibold">{percent(marks.wrongRate)}</strong>. The bar was 5 percent or
                less. A wrong answer said plainly is worse than no answer, so this is the number to fix before
                the promise on the front page gets any wider.
              </p>
            )}

            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">Answered rather than declined</dt>
                <dd className="text-2xl font-semibold">
                  {percent(gate.filter((r) => r.trustworthy).length / gate.length)}
                </dd>
              </div>
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">Median time</dt>
                <dd className="text-2xl font-semibold">
                  {median(gate.map((r) => r.seconds)).toFixed(1)}s
                </dd>
              </div>
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">Graded by hand</dt>
                <dd className="text-2xl font-semibold">
                  {marks?.graded ?? 0} of {gate.length}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-sm text-chalk-dim">
              How it was graded: first pass by an AI, the wrong ones checked by James.
            </p>
            <h3 className="mt-8 text-lg font-semibold">By kind of work</h3>
            <p className="mt-1 text-sm text-chalk-dim">
              This is the number that decides what Koavo should promise, so the weak one is here too.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-board-edge">
                    <th scope="col" className="py-2 pr-4 font-semibold">Kind</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Asked</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Right</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">Wrong</th>
                    <th scope="col" className="py-2 font-semibold">Said it was not sure</th>
                  </tr>
                </thead>
                <tbody>
                  {kinds.map((row) => (
                    <tr key={row.kind} className="border-b border-board-edge">
                      <th scope="row" className="py-2 pr-4 font-medium capitalize">{row.kind}</th>
                      <td className="py-2 pr-4">{row.asked}</td>
                      <td className="py-2 pr-4">{row.right}</td>
                      <td className={`py-2 pr-4 ${row.wrong > 0 ? "font-semibold text-again" : ""}`}>
                        {row.wrong}
                      </td>
                      <td className="py-2">{row.unsure}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-chalk-dim">
              An answer Koavo would not stand behind is not spoken as fact: it says it is not sure and names what it
              would need. That is counted above as declined, not as a wrong answer.
            </p>
            <p className="mt-3 text-sm text-chalk-dim">
              Answered does not mean right. It means Koavo was willing to say it. Whether it was right is the hand
              grading, and that is what the Right and Wrong columns hold.
            </p>
          </>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Can it see your work?</h2>
        <p className="mt-1 text-sm text-chalk-dim">
          Each skill is judged on its own. The bars: at most 5% of wrong work passed, at least 85% of right work
          passed within two views, and a median check of 2 seconds or less.
        </p>

        {skills.length === 0 ? (
          <div className="mt-4 rounded-workbench border border-again/40 bg-again-soft p-5">
            <p className="font-semibold text-again">Not measured yet.</p>
            <p className="mt-2 text-sm text-chalk-dim">
              No labelled photos have been taken, so this has not been run. Running it without photos would mean
              inventing results, and the runner refuses to do that. The capture studio lists every state that needs
              photographing.
            </p>
            <Link href="/studio/capture" className="mt-3 inline-block text-sm font-medium text-chalk underline">
              Open the capture studio
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-board-edge text-left">
                  <th className="py-2 pr-4 font-semibold">Skill</th>
                  <th className="py-2 pr-4 font-semibold">Samples</th>
                  <th className="py-2 pr-4 font-semibold">Passed wrong work</th>
                  <th className="py-2 pr-4 font-semibold">Passed right work</th>
                  <th className="py-2 pr-4 font-semibold">Said cannot tell</th>
                  <th className="py-2 pr-4 font-semibold">Median</th>
                  <th className="py-2 pr-4 font-semibold">p95</th>
                  <th className="py-2 pr-4 font-semibold">Cost a check</th>
                  <th className="py-2 font-semibold">Clears the bar</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((run) => (
                  <tr key={`${run.lessonId}-${run.split}`} className="border-b border-board-edge">
                    <td className="py-2 pr-4">
                      {run.lessonId}
                      <span className="ml-1 text-chalk-dim">({run.split})</span>
                    </td>
                    <td className="py-2 pr-4">
                      {run.rightSamples} right, {run.mistakeSamples} wrong
                    </td>
                    <td className="py-2 pr-4">
                      {percent(run.falsePassRate)} <span className="text-chalk-dim">({run.falsePasses})</span>
                    </td>
                    <td className="py-2 pr-4">{percent(run.passWithinTwoViewsRate)}</td>
                    <td className="py-2 pr-4">{percent(run.cannotTellRate)}</td>
                    <td className="py-2 pr-4">{run.medianSeconds.toFixed(2)}s</td>
                    <td className="py-2 pr-4">{run.p95Seconds.toFixed(2)}s</td>
                    <td className="py-2 pr-4">₹{run.rupeesPerCheck.toFixed(4)}</td>
                    <td className="py-2">
                      <span className={run.gate.passed ? "font-semibold text-pass" : "font-semibold text-again"}>
                        {run.gate.passed ? "passed" : "failed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {skills.some((s) => !s.gate.passed) && (
              <ul className="mt-3 space-y-1 text-sm text-again">
                {skills
                  .filter((s) => !s.gate.passed)
                  .flatMap((s) => s.gate.reasons.map((reason) => `${s.lessonId}: ${reason}`))
                  .map((line) => (
                    <li key={line}>{line}</li>
                  ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Where the samples came from</h2>
        <p className="mt-2 text-sm text-chalk-dim">
          The photos and screenshots for the seeing test are taken and labelled by the person building Koavo, using the
          capture studio. Half of every state is held back and only ever measured, never used to tune wording or
          thresholds.
        </p>
        <p className="mt-2 text-sm text-chalk-dim">
          The screenshots for the answers test are rendered from real code with real mistakes, by{" "}
          <code className="font-mono text-xs">eval/questions/make-screens.ts</code>. They are made rather than
          captured from anyone&apos;s machine, so the set is repeatable. The ten written first were used to choose the
          wording of the checks, so they are a tune set and cannot also be the gate.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">What is not measured</h2>
        <ul className="mt-2 space-y-1 text-sm text-chalk-dim">
          <li>· How well the camera check does on a real paper boat, which needs the photos.</li>
          <li>· Whether the four wrong answers would mislead a learner in practice, rather than on paper.</li>
          <li>· How many people finish a lesson without help from us.</li>
        </ul>

        <p className="mt-4 rounded-workbench border border-again bg-again-soft p-4 text-sm">
          <strong className="font-semibold">Nobody outside the team has tried Koavo.</strong>{" "}
          Every number on this page comes from automated runs and from the person
          who built it. No learner, and no judge, has sat down with it and been
          watched. That test was planned and was not done, so nothing here should
          be read as evidence that it works for a stranger.
        </p>
      </section>
    </main>
      <SiteFooter />
    </>
  );
}

function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}
