// capabilities 13.8.10 "Report on analysis". It does what ./writes.ts says of it: the answer is asked for as one written study,
// and as a page or file when the project names one.

import { e13_8_10 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, changed, process, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { ACCEPT, aStudy, list, settledWith, show, studies } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  theAnswer: {
    id: "theAnswer",
    text: "Ask for the written study a busy reader can act on. Say the question and the decision it is for, then the answer in the first line. Give each finding with the figure behind it, how many cases it rests on and how strongly it is held, then what the study cannot say and what to look at next. Tell a result that went against the claim as plainly as one that went for it. Use only the figures and plans that bear on this study. When no plan is given, say that no line was fixed beforehand to test this against, and hold each finding weakly. When the only plan was withdrawn, say that, and hold each finding weakly too. Say why it matters by the aim when one is given. An aim listed as dropped is not named.",
  },
  thePage: {
    id: "thePage",
    text: "Ask for the page or file this study hands over. Say its form, as the project names it, and who it is for. Name every record it is built from, so that somebody else can build it again: the project, each reading and the test plan. Leave out a plan listed as withdrawn. Say that it stays inside the business unless a person decides to publish it.",
  },
} as const;

const ANSWER = "answer-of-study", PAGE = "report-of-study";
/** The newest figure that was found for each measure. A forecast or a budget is not a finding. */
const figures = (f: Facts): readonly Rec[] => {
  const newest = new Map<unknown, Rec>();
  for (const r of all(f, MetricReading)) {
    const had = newest.get(r.value["metric"]);
    if ((r.value["scenario"] ?? "actual") === "actual" && (!had || String(had.value["as_of"]) <= String(r.value["as_of"]))) newest.set(r.value["metric"], r);
  }
  return [...newest.values()];
};
const planned = (f: Facts, withdrawn: boolean): readonly Rec[] => all(f, PreRegistration).filter((r) => r.value["status"] !== "superseded" && (r.value["status"] === "withdrawn") === withdrawn);
/** The aims a study bears on: the ones it says it serves, or every one under way when it names none. */
const aims = (f: Facts, study: Rec): readonly Rec[] => { const named = list(study, "serves"); return all(f, Goal).filter((r) => r.value["status"] === "active" && (!named.length || named.includes(r.id))); };
const handsOver = (r: Rec): boolean => list(r, "deliverables").length > 0;

const modelAccepted: Guard = { says: `${placeOf(DecisionRecord)} holds a review that accepted the data model the figures rest on`, reads: [placeOf(DecisionRecord)], holds: (f) => all(f, DecisionRecord).some((d) => settledWith(d, ACCEPT)) };
const figureFound: Guard = { says: `${placeOf(MetricReading)} holds a figure that was found and not forecast`, reads: [placeOf(MetricReading)], holds: (f) => figures(f).length > 0 };

export const program = process(e13_8_10, {
  title: "Report on analysis",
  activities: {
    "13.8.10.N1": activity({
      title: "Report on analysis",
      entry: both(aStudy(""), modelAccepted, figureFound),
      exit: leftBehind("the answer is asked for as one written study, and as a page or file when the project names one", [
        { record: Request, which: requestsFor(ResearchSynthesis, ANSWER), fields: RAISED },
        { record: Request, which: requestsFor(Artifact, PAGE), fields: RAISED, unless: "the project names nothing to deliver" },
      ], [PreRegistration, Goal]),
      tasks: {
        "13.8.10.N1.N1": request({
          title: "Ask for the written study", from: "13.8.10", wants: ResearchSynthesis, subject: ANSWER, reads: [Project, MetricReading], mayRead: [PreRegistration, Goal], prompt: prompts.theAnswer,
          due: (f) => studies(f).map((r) => ({
            of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(MetricReading, figures(f)), ...basisOf(PreRegistration, [...planned(f, false), ...planned(f, true)]), ...basisOf(Goal, aims(f, r))],
            inputs: {
              study: show([r], "name", "purpose", "problem", "informs"), figures: show(figures(f), "metric", "as_of", "value", "unit", "count", "note"),
              plans: show(planned(f, false), "thesis", "measures", "results", "deviations"), withdrawn_plans: show(planned(f, true), "thesis", "results", "deviations"),
              aims: show(aims(f, r), "statement"), dropped_aims: show(all(f, Goal).filter((g) => g.value["status"] === "dropped"), "statement"),
            },
          })),
        }),
        "13.8.10.N1.N2": request({
          title: "Ask for the page or file", from: "13.8.10", wants: Artifact, subject: PAGE, reads: [Project, MetricReading], mayRead: [PreRegistration], prompt: prompts.thePage,
          due: (f) => studies(f).filter(handsOver).map((r) => ({
            of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(MetricReading, figures(f)), ...basisOf(PreRegistration, planned(f, false))],
            inputs: { study: show([r], "name", "deliverables", "sponsor"), readings: show(figures(f), "metric", "as_of", "inputs"), plans: show(planned(f, false), "status"), withdrawn_plans: show(planned(f, true), "status") },
          })),
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Project, ["purpose", "informs"]), changed(MetricReading, ["value"]), changed(PreRegistration, ["results", "deviations"])],
});
