// 13.4.1.2 "Assess readiness for change". It does what ./writes.ts says of it.

import { create } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { all, leftBehind, stillToSay } from "../../activity-parts.ts";
import { DECIDED, entries, hasMeasure, holds, listIn, NO_TEAM_PLAN, notRetired, projects, roleName, roles, wordsIn } from "./the-change.ts";

export const prompts = {
  startsNow: {
    id: "startsNow",
    text: "A person is about to decide whether a change starts. Read the name of the change and what it will produce. Write the question they answer: one plain sentence that asks whether this change starts now. Do not answer it, and do not say what you would choose.",
  },
} as const;

const READINESS = "readiness-for-change", START = "start-of-change-";
/** What has to be ready before a change starts. Each is scored on its own. */
const AREAS = ["training", "messages", "sponsor", "people-affected", "team-and-its-time"] as const;

/** The changes that say what they will produce, so that everybody scores the same one. */
const described = (f: Facts): readonly Rec[] => projects(f).filter((p) => listIn(p, "deliverables").length > 0);
/** Who is asked for a score: each person the change touches. */
const asked = (f: Facts, project: Rec): readonly Rec[] => entries(f, project.id).filter((r) => r.value["person"] !== undefined);
const scored = (f: Facts): readonly Rec[] => described(f).filter((p) => asked(f, p).length > 0);

const teamNote = (f: Facts): string => {
  if (!all(f, TeamPlan).length) return NO_TEAM_PLAN;
  const open = roles(f).filter((r) => r.status !== "filled");
  return open.length ? `Not filled on the team plan: ${open.map(roleName).join(", ")}.` : "Every role on the team plan is filled.";
};
/** The last scores of a change, the weakest area first. */
const scoresOf = (f: Facts, project: string): string => {
  const mine = all(f, MetricReading).filter((r) => AREAS.some((a) => r.id.startsWith(`${READINESS}-${project}-${a}-`))), last = mine.map((r) => wordsIn(r, "as_of")).toSorted().at(-1);
  return mine.filter((r) => r.value["as_of"] === last).toSorted((a, b) => Number(a.value["value"]) - Number(b.value["value"])).map((r) => `${wordsIn(r, "entity")}: ${String(r.value["value"])}`).join(", ");
};

export const assessReadiness = activity({
  title: "Assess readiness for change",
  entry: both(
    holds([Project], "a change that says what it will produce", (f) => described(f).length > 0),
    holds([ProjectStakeholderRegister, Project], "a person that change touches", (f) => scored(f).length > 0),
    notRetired("readiness for change", () => [READINESS]),
  ),
  exit: leftBehind("each area that has to be ready has a score, and a person decided whether the change starts", [
    { record: MetricReading, which: (r) => r.id.startsWith(`${READINESS}-`), fields: ["id", "metric", "as_of", "value", "count", "entity", "source"] },
    { record: Metric, which: (r) => r.id === READINESS, fields: ["id", "name", "information_need", "kind", "attribute", "unit", "measurement_function", "target", "bands"], unless: "nobody has said yet what score is ready" },
    { record: DecisionRecord, which: (r) => r.id.startsWith(START), fields: [...DECIDED, "note"] },
  ], [TeamPlan]),
  tasks: {
    "13.4.1.2.N1": leaving(task.code.compute({
      title: "Define the measure of readiness", act: create(Metric, "id", { ids: [READINESS] }), reads: [Project], mayRead: [Metric],
      compute: (f) => (hasMeasure(f, READINESS) ? [] : [{ id: READINESS, value: {
        id: READINESS, name: "Readiness for change", information_need: "Which area is not ready for this change yet?", kind: "indicator", attribute: "readiness as scored by the people the change touches",
        unit: "points from 1 to 5", measurement_function: "the sum of the scores for the area, over the number of people who scored it",
      } }]),
    }), ["target", "bands"]),
    "13.4.1.2.N2": task.person({
      title: "Say what score is ready", act: create(Metric, "id", { ids: [READINESS] }), reads: [Project],
      only: stillToSay([READINESS], ["target", "bands"]), asks: { id: "readyFrom", text: "Areas are scored from 1, not at all ready, to 5, fully ready. What score means an area is ready, and below what score should a change not start?" }, fill: ["target", "bands"], confirm: {},
    }),
    "13.4.1.2.N3": leaving(task.code.compute({
      title: "Prepare one score for each area", act: create(MetricReading, "id", { ids: [`${READINESS}-`] }), reads: [Project, ProjectStakeholderRegister],
      compute: (f) => scored(f).flatMap((p) => AREAS.map((area) => {
        const id = `${READINESS}-${p.id}-${area}-${f.today}`;
        return { id, value: { id, metric: READINESS, as_of: f.today, count: asked(f, p).length, entity: area, source: "the scores people gave that day" } };
      })),
    }), ["value"]),
    "13.4.1.2.N4": task.person({
      title: "Give the scores", act: create(MetricReading, "id", { ids: [`${READINESS}-`] }), reads: [Project, ProjectStakeholderRegister],
      only: stillToSay([`${READINESS}-`], ["value"]), asks: { id: "scores", text: "From 1, not at all, to 5, fully: how ready is each of these areas for the change? Ask everybody the change touches to score alone, and give the average." },
      fill: ["value"], confirm: (_r, f) => ({ as_of: f.today }),
    }),
    "13.4.1.2.N5": leaving(task.worker.generate({
      title: "Put the question of whether the change starts", act: create(DecisionRecord, "id", { ids: [START] }), reads: [Project, ProjectStakeholderRegister], mayRead: [TeamPlan],
      prompt: prompts.startsNow, fills: ["question"],
      each: (f) => scored(f).map((p) => {
        const id = `${START}${p.id}-${f.today}`;
        return { about: id, inputs: { change: wordsIn(p, "name"), produces: listIn(p, "deliverables") }, fixed: { id, options: ["Start now", "Wait", "Change the plan"], status: "open", note: teamNote(f) } };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.4.1.2.N6": task.person({
      title: "Decide whether the change starts", act: create(DecisionRecord, "id", { ids: [START] }), reads: [Project], mayRead: [MetricReading],
      only: stillToSay([START], ["answer", "reasons", "decided_by"]), asks: { id: "startOrWait", text: "Here are the scores, the weakest area first. Do you start, wait or change the plan, what decided it, and who made the decision? If an area scored low and you start anyway, say why." },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
      shows: (r, f) => `${projects(f).filter((p) => r.id.startsWith(`${START}${p.id}-`)).map((p) => scoresOf(f, p.id)).join("; ")}. ${wordsIn(r, "note")}`,
    }),
  },
});
