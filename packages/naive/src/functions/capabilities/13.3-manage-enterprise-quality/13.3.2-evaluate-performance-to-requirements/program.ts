// capabilities 13.3.2 "Evaluate performance to requirements". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.3.2.1 and 13.3.2.2 do what ./writes.ts says of them. 13.3.2.2.1 and 13.3.2.2.2 have no task of their own, because code
// counts what was tested, and whether it is enough, each time the results are shown or judged.

import { e13_3_2 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whatToChange: {
    id: "whatToChange",
    text: "A round of quality tests is done. Say what about the work should be kept, changed or stopped. Give each as one piece of advice: in do, write keep, change or stop; in what, say in plain words what it is about and what should be different; in why, name the result that speaks for it. Use only the checks, defects, faults and cases you are given. Say nothing about what stands under left_out: a defect that was withdrawn, a fault that is fixed or a customer who only asked something. Do not judge the round as a whole, and do not decide what happens next, because others do that.",
  },
  whatNext: {
    id: "whatNext",
    text: "A round of quality tests is done. List each thing the business could do next as an option, in one plain sentence with what the results say for it. The first option is to go on as it is, with how many of those tested were right. When enough_tested is false, one option is to test more, with how many more are needed. Give an option for each defect, each open fault and each customer case that calls for one. When defects says none on record and some failed, say that nobody described them. When faults says none on record, say that no open fault was read. When customer_cases says none on record, say that no customer has reported a problem. Use nothing that stands under left_out. Do not say which option is best, because a person chooses.",
  },
} as const;

const TESTED = "tested-", DONE = "a-test-that-was-done", FAILED = "what-failed-the-test", NEXT = "what-follows-the-tests-", ROUND = "round-of-tests-";
/** With fewer than this tested, a result says too little to doubt another by. Used when the measure does not say how many it needs. Not tested yet. */
const FEW = 5;
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
const isActual = (r: Rec): boolean => r.value["scenario"] === undefined || r.value["scenario"] === "actual";
const newestFirst = (rs: readonly Rec[], field: string): readonly Rec[] => rs.toSorted((a, b) => (String(a.value[field]) < String(b.value[field]) ? 1 : -1));

/** The traits to test: each active measure that says what it is about, how it is tested and what it has to reach. */
const traits = (f: Facts): readonly Rec[] => all(f, Metric).filter((m) => m.value["status"] === "active" && ["entity", "collection_method", "target"].every((k) => m.value[k] !== undefined));
/** Where a result came from: the work as its process says it is done, as it is done today, or only what came out of it. */
const sourceOf = (f: Facts, m: Rec): string => {
  const work = all(f, Process).find((p) => p.id === m.value["entity"] && p.value["status"] !== "retired");
  return !work ? "the test itself, of the finished product alone" : work.value["status"] === "draft" ? "the test itself, while its steps are not settled" : "the test itself";
};
/** What the test before this one measured, in words for the person who gives the new figure. A result that rests on too few is not used. */
const lastTime = (r: Rec, f: Facts): string => {
  const needs = Number(all(f, Metric).find((m) => m.id === r.value["metric"])?.value["min_count"] ?? FEW);
  const [last] = newestFirst(all(f, MetricReading).filter((x) => x.id !== r.id && x.value["metric"] === r.value["metric"] && isActual(x) && Number(x.value["count"] ?? 0) >= needs), "as_of");
  return last ? `The last test, on ${String(last.value["as_of"])}, gave ${String(last.value["value"])} from ${String(last.value["count"])}. If the new figure is far from that, look twice before you give it.` : "There is no earlier test to set beside it.";
};
/** The readings of the last day on which a trait was tested. When one names no day, those are looked at, so that what they lack is said. */
const lastTests = (r: Rec, f: Facts): boolean => {
  const its = all(f, MetricReading).filter((x) => x.id.startsWith(TESTED));
  const undated = its.filter((x) => x.value["as_of"] === undefined);
  if (undated.length > 0) return undated.includes(r);
  return its.includes(r) && r.value["as_of"] === newestFirst(its, "as_of")[0]?.value["as_of"];
};
const traitToTest: Guard = {
  says: `${placeOf(Metric)} holds an active measure that says what it is about, how it is tested and the target it has to reach`, reads: [placeOf(Metric)], holds: (f) => traits(f).length > 0,
};

const dayOf = (r: Rec): string => String(r.value["inspected_at"]).slice(0, 10);
/** The checks of the last day on which anything was checked. A check of nothing counts for none. */
const round = (f: Facts): readonly Rec[] => { const its = newestFirst(all(f, Inspection).filter((r) => Number(r.value["sample_size"] ?? 0) > 0), "inspected_at"); return its.filter((r) => dayOf(r) === dayOf(its[0]!)); };
type Result = { readonly measure: Rec; readonly reading: Rec };
/** What the last tests measured: the readings 13.3.2.1 wrote on its last day, each with its measure, when that is still in use. */
const results = (f: Facts): readonly Result[] => {
  const its = newestFirst(all(f, MetricReading).filter((r) => r.id.startsWith(TESTED) && isActual(r)), "as_of");
  return its.filter((r) => r.value["as_of"] === its[0]?.value["as_of"]).flatMap((reading) => all(f, Metric).filter((m) => m.id === reading.value["metric"] && m.value["status"] !== "retired" && m.value["target"] !== undefined).map((measure) => ({ measure, reading })));
};
const reached = ({ measure, reading }: Result): boolean => {
  const { value, direction } = measure.value["target"] as { readonly value: number; readonly direction: string }, got = Number(reading.value["value"]);
  return direction === "up" ? got >= value : direction === "down" ? got <= value : got === value;
};
const enough = ({ measure, reading }: Result): boolean => Number(reading.value["count"] ?? 0) >= Number(measure.value["min_count"] ?? 1);
/** How the round came out, by rule. */
const judgement = (rs: readonly Result[]): string => (!rs.every(enough) ? "unclear" : rs.every(reached) ? "met" : rs.some(reached) ? "partly-met" : "not-met");

const withdrawn = (r: Rec): boolean => r.value["status"] === "withdrawn";
const open = (r: Rec): boolean => r.value["status"] === "open" || r.value["status"] === "in-progress";
const went = (r: Rec): boolean => r.value["kind"] === "problem" || r.value["kind"] === "complaint";
/** Everything known about the round, for the one who says what to change and the one who lists what could be done. */
const known = (f: Facts) => {
  const of = <T>(type: Parameters<typeof all>[1], shown: T): T | "none on record" => (all(f, type).length ? shown : "none on record");
  return {
    checks: show(round(f), "verdict", "sample_size", "defects"),
    results: results(f).map((r) => ({ measure: r.measure.value["name"], attribute: r.measure.value["attribute"], unit: r.measure.value["unit"], target: r.measure.value["target"], value: r.reading.value["value"], tested: r.reading.value["count"], needed: r.measure.value["min_count"], enough_tested: enough(r), note: r.reading.value["note"] })),
    defects: of(AuditFinding, show(all(f, AuditFinding).filter((r) => !withdrawn(r)), "condition", "grade", "status")),
    faults: of(Bug, show(all(f, Bug).filter(open), "title", "severity")),
    customer_cases: of(SupportCase, show(all(f, SupportCase).filter(went), "summary", "status")),
    left_out: { withdrawn_defects: show(all(f, AuditFinding).filter(withdrawn), "condition", "grade"), settled_faults: show(all(f, Bug).filter((r) => !open(r)), "title"), other_cases: show(all(f, SupportCase).filter((r) => !went(r)), "summary") },
  };
};
const somethingChecked: Guard = { says: `${placeOf(Inspection)} holds a check of at least one thing`, reads: [placeOf(Inspection)], holds: (f) => round(f).length > 0 };
const measureInUse: Guard = { says: `${placeOf(Metric)} holds a measure with a target that is not retired`, reads: [placeOf(Metric)], holds: (f) => all(f, Metric).some((m) => m.value["status"] !== "retired" && m.value["target"] !== undefined) };
const realResult: Guard = { says: `${placeOf(MetricReading)} holds what a real test of such a measure gave, and not a forecast`, reads: [placeOf(MetricReading)], holds: (f) => results(f).length > 0 };

const [defects, theirDefects] = requestInTheirWords({
  title: "Prepare the ask for what failed", from: "13.3.2.1", wants: AuditFinding, subject: FAILED, reads: [Metric],
  question: { id: "defects", text: "Did any of those tested fail? If so, what was wrong with each one, what should it have met, and how serious is it? Say no when none failed." },
  due: (f) => traits(f).map((m) => ({ of: m.id, basis: basisOf(Metric, [m]) })),
});
const [check, theirCheck] = requestInTheirWords({
  title: "Prepare the ask for the record of the test", from: "13.3.2.1", wants: Inspection, subject: DONE, reads: [Metric],
  question: { id: "disposition", text: "Which test did you follow and what did it have to reach? Who tested, on what day, how many, and how many failed? Do you accept what was tested, accept it with a reservation, have it done again or reject it?" },
  due: (f) => traits(f).map((m) => ({ of: m.id, basis: basisOf(Metric, [m]) })),
});

export const program = process(e13_3_2, {
  title: "Evaluate performance to requirements",
  activities: {
    "13.3.2.1": activity({
      title: "Test against quality plan",
      entry: traitToTest,
      exit: leftBehind("one reading holds what each test measured, and the record of the check is asked for", [
        { record: MetricReading, which: lastTests, fields: ["id", "metric", "entity", "as_of", "value", "unit", "count", "source", "note"] },
        { record: Request, which: requestsFor(Inspection, DONE), fields: RAISED },
        { record: Request, which: requestsFor(AuditFinding, FAILED), fields: RAISED, unless: "none of those tested failed" },
      ], [Process]),
      tasks: {
        "13.3.2.1.N1": leaving(task.code.compute({
          title: "Set out what is tested", act: create(MetricReading, "id", { ids: [TESTED] }), reads: [Metric], mayRead: [Process],
          compute: (f) => traits(f).map((m) => {
            const id = `${TESTED}${m.id}-${f.today}`;
            return { id, value: { id, metric: m.id, entity: m.value["entity"], as_of: f.today, unit: m.value["unit"], source: sourceOf(f, m) } };
          }),
        }), ["value", "count", "note"]),
        "13.3.2.1.1": task.person({
          title: "Do the test and say what came out", act: create(MetricReading, "id", { ids: [TESTED] }), reads: [Metric],
          asks: { id: "measured", text: "What did the test measure, in the unit of the measure? How many did you test? What did you do differently from the way the test is written, and could that change the result?" },
          fill: ["value", "count", "note"], confirm: {}, only: (r) => r.id.startsWith(TESTED) && r.value["value"] === undefined, shows: lastTime,
        }),
        "13.3.2.1.N2": defects,
        "13.3.2.1.2": theirDefects,
        "13.3.2.1.N3": check,
        "13.3.2.1.3": theirCheck,
      },
    }),
    "13.3.2.2": activity({
      title: "Assess results of tests",
      entry: both(somethingChecked, measureInUse, realResult),
      exit: leftBehind("the round of tests is judged, and a person has decided what happens next", [
        { record: DecisionRecord, which: (r) => r.id.startsWith(NEXT), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
        { record: PerformanceAssessment, which: (r) => r.id.startsWith(ROUND), fields: ["id", "subject", "assessed_on", "assessed_by", "judgement", "readings", "facts", "advice"] },
      ], [AuditFinding, Bug, SupportCase]),
      tasks: {
        "13.3.2.2.3": leaving(task.worker.generate({
          title: "Judge the round and say what should be better", act: create(PerformanceAssessment, "id", { ids: [ROUND] }), reads: [Inspection, Metric, MetricReading], mayRead: [AuditFinding, Bug, SupportCase],
          prompt: prompts.whatToChange, fills: ["advice"],
          each: (f) => {
            const checks = round(f), day = dayOf(checks[0]!), id = `${ROUND}${day}`;
            return [{ about: id, inputs: known(f), fixed: {
              id, subject: `The quality tests of ${day}`, assessed_on: f.today, judgement: judgement(results(f)), readings: results(f).map((r) => r.reading.id), facts: basisOf(Inspection, checks),
            } }];
          },
        }), ["assessed_by"]),
        "13.3.2.2.N1": task.person({
          title: "Stand behind the judgement", act: create(PerformanceAssessment, "id", { ids: [ROUND] }), reads: [Inspection],
          asks: { id: "judged", text: "Is this how the round of tests came out? If so, who judged it?" }, fill: ["assessed_by"], confirm: (_r, f) => ({ assessed_on: f.today }),
          only: (r) => r.id.startsWith(ROUND) && r.value["assessed_by"] === undefined,
        }),
        "13.3.2.2.N2": leaving(task.worker.generate({
          title: "List what could happen next", act: create(DecisionRecord, "id", { ids: [NEXT] }), reads: [Inspection, Metric, MetricReading], mayRead: [AuditFinding, Bug, SupportCase],
          prompt: prompts.whatNext, fills: ["options"],
          each: (f) => { const id = `${NEXT}${dayOf(round(f)[0]!)}`; return [{ about: id, inputs: known(f), fixed: { id, question: "These tests are done. What happens next?", status: "open" } }]; },
        }), ["answer", "reasons", "decided_by"]),
        "13.3.2.2.4": task.person({
          title: "Decide what happens next", act: create(DecisionRecord, "id", { ids: [NEXT] }), reads: [Inspection],
          asks: { id: "next", text: "Which of these do you choose? What in the results made you choose it, and what speaks against it? Who made this decision?" },
          fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }), only: (r) => r.id.startsWith(NEXT) && r.value["status"] === "open",
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
});
