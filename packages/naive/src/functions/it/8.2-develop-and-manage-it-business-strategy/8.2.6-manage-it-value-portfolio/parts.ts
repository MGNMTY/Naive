// What 8.2.6's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { sha256 } from "../../../../core/line-hash.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_2_6_3, E8_2_6_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { all, answerOf, budgetsNow, decisionIn, fileOf, has, isDay, isPast, ofIt, readsOtherwise, restingOn, standing, state, updatedSince, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

/** Whether a day falls in the year of the run. */
const thisYear = (day: string | undefined, f: Facts): boolean => day !== undefined && day.slice(0, 4) === f.today.slice(0, 4);
/** Whether a project ran this year. One that says no days is told of as well. */
const ranThisYear = (p: Rec, f: Facts): boolean => {
  const starts = wordsAt(p, "starts")[0], ends = wordsAt(p, "ends")[0], year = f.today.slice(0, 4);
  return (starts === undefined || starts.slice(0, 4) <= year) && (ends === undefined || ends.slice(0, 4) >= year || standing([p]).length > 0);
};
const fingerprint = (r: Rec): string => sha256(`${JSON.stringify(r.value, null, 2)}\n`);

export const statement: readonly [Writing, How] = [specOf(writing, E8_2_6_3), {
  title: "Communicate business technology value contribution",
  parts: {
    [Artifact.id]: {
      named: ["what-technology-did-in-"],
      prompt: "Put on record one copy of the yearly statement of what technology did for the business. It speaks of every goal, project and figure in the inputs, those that did not pay off included.",
      items: (read, f) => {
        const year = f.today.slice(0, 4), first = `what-technology-did-in-${year}`;
        const told: Item["from"] = [[Goal, read(Goal)], [Project, ofIt(read(Project)).filter((p) => ranThisYear(p, f))], [MetricReading, read(MetricReading).filter((r) => has(r, "source") && thisYear(wordsAt(r, "as_of")[0], f))]];
        const copy = (id: string, more: Readonly<Record<string, unknown>> = {}): Item => ({ about: id, from: told, settled: { kind: "document", title: `What technology did for the business in ${year}`, function: "it", url: fileOf(Artifact, id), built_from: told.flatMap(([, rs]) => rs.map((r) => ({ record: r.id, sha256: fingerprint(r) }))), ...more } });
        // The person names the readers on the first copy, which is for the first of them. Each of the others gets one in its own words.
        const readers = all(f, Artifact).filter((a) => a.id === first).flatMap((a) => wordsAt(a, "audience")).slice(1);
        return [copy(first), ...readers.map((who) => copy(`${first}-for-${who}`, { audience: [who] }))];
      },
      question: "Who is this copy for, and may it go out? If more than one kind of reader gets the statement, name them all. This copy is for the first, and each of the others gets one of its own.",
    },
  },
}];

const GO_ON = "go-on", RESHAPE = "reshape", PAUSE = "pause", STOP = "stop";
const futureOf = (p: Rec): string => `future-of-project-${p.id}`;
const amount = (p: Rec, at: string): number | undefined => { const v = p.value[at]; const n = typeof v === "object" && v !== null && "value" in v ? v.value : undefined; return typeof n === "number" ? n : undefined; };
/** The last day and the sum of a project, in words that the question about it keeps. */
const termsNow = (p: Rec): string => `When this was asked, the project was to end on ${wordsAt(p, "ends")[0] ?? "no day"} and might cost ${amount(p, "budget") ?? "no stated sum"}.`;
const STATE_AFTER: Readonly<Record<string, string>> = { [STOP]: "cancelled", [PAUSE]: "on-hold" };
/** The state an answer puts a project in. A reshaped one goes on in the state it had, and an answer that names none of the ways holds the project until somebody says which it is. */
const stateAfter = (p: Rec, answer: string | undefined): string => answer === RESHAPE ? state(p) ?? "active" : STATE_AFTER[answer ?? ""] ?? "on-hold";
/** Whether a project shows what the person chose: it is stopped or no longer runs, or, where it runs, its last day or its sum is another one. */
const shows = (p: Rec, d: Rec): boolean => state(p) === "active" ? readsOtherwise(d, termsNow(p)) : answerOf(d) !== STOP || state(p) === STATE_AFTER[STOP];
/** Whether a project's cost, dates or worth put its future in question. One with no sum and no last day has nothing that shows it is on course. */
const inQuestion = (p: Rec, f: Facts): boolean => {
  const cost = amount(p, "cost_to_date"), most = amount(p, "budget"), ends = wordsAt(p, "ends")[0], steps = p.value["milestones"];
  const late = Array.isArray(steps) && steps.map((m: unknown): Rec => ({ id: p.id, value: { m } })).some((m) => !has(m, "m.met") && wordsAt(m, "m.due").some((d) => isPast(d, f)));
  return (cost !== undefined && most !== undefined && cost > most) || (ends !== undefined && isPast(ends, f)) || late || !has(p, "benefits[].what") || (most === undefined && (ends === undefined || !isDay(ends)));
};
/** The IT projects to decide about, and those that were asked about already. */
const underReview = (running: readonly Rec[], f: Facts): readonly Rec[] => {
  const ids = new Set(running.map((p) => p.id));
  return ofIt(all(f, Project)).filter((p) => decisionIn(f, DecisionRecord, futureOf(p)) !== undefined || (ids.has(p.id) && inQuestion(p, f)));
};
/** What the question notes of the project, kept as it was first written when the question is put again. */
const noteOn = (p: Rec, f: Facts): string => { const asked = decisionIn(f, DecisionRecord, futureOf(p)); return (asked && wordsAt(asked, "note")[0]) ?? termsNow(p); };
/** The readings of what a project was to move, or all of them where it names no measure. */
const readingsOf = (p: Rec, readings: readonly Rec[]): readonly Rec[] => { const m = wordsAt(p, "benefits[].metric"); return m.length ? readings.filter((r) => wordsAt(r, "metric").some((x) => m.includes(x))) : readings; };

export const adjustments: readonly [Writing, How] = [specOf(writing, E8_2_6_4), {
  title: "Determine and implement IT portfolio adjustments",
  parts: {
    [DecisionRecord.id]: {
      named: ["future-of-project-"],
      prompt: `A project's worth, cost or dates have put its future in question. Set out four ways with these ids: ${GO_ON}, ${RESHAPE}, ${PAUSE} and ${STOP}. Make the case for each from what the project was to bring, what it has cost and where its dates stand. Where nothing was measured or no budget was there, say so. An undated figure settles nothing. Do not choose a way.`,
      items: (read, f) => underReview(read(Project), f).map((p) => ({ about: futureOf(p), settled: { note: noteOn(p, f), decides: { record: Project.id, path: fileOf(Project, p.id) } }, from: [[Project, [p]], [MetricReading, readingsOf(p, read(MetricReading))], [Budget, budgetsNow(read(Budget), f)]] })),
      question: "Should this project go on as it is, be reshaped, be paused or be stopped? Say what settled it, what should be better afterward, and on what day somebody looks whether it is.",
      yes: () => ({ status: "decided" }),
    },
    [Project.id]: {
      prompt: "A person decided that this project is not to go on as it is. Give the currency of the new sum. Change nothing else.",
      items: (read, f) => underReview(read(Project), f).flatMap((p) => {
        const d = decisionIn(f, DecisionRecord, futureOf(p)), answer = answerOf(d);
        if (d === undefined || answer === undefined || answer === GO_ON) return [];
        // A project that goes on and shows what was chosen is not asked about again, nor is one that a person took up again later.
        if (state(p) === "active" && shows(p, d) && updatedSince(p, d)) return [];
        return [{ about: p.id, from: [[Project, [p]], [Budget, budgetsNow(read(Budget), f)], [DecisionRecord, [d]]] as const }];
      }),
      question: "What is the project's last day now, or the day it stops, and what may it cost in all from now on? For a project that stops, that is what it has cost already. For one that is reshaped, at least one of the two is new.",
      // The project had a last day, a sum and a state before anybody chose, so none of them says that the choice was carried out.
      written: (p, item) => restingOn(item, DecisionRecord).every((d) => updatedSince(p, d)),
      said: (p, item) => restingOn(item, DecisionRecord).every((d) => shows(p, d)),
      yes: (p, f) => ({ status: stateAfter(p, answerOf(decisionIn(f, DecisionRecord, futureOf(p)))) }),
    },
  },
}];
