// 3.4.5: the one question on how the keeping of customers is measured. It rests on two things: what the customers who come
// first need, which is the only thing that sets a target, and whether any support case can be counted yet.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { ours } from "../../reasons-and-choices.ts";
import { all, fileOf } from "../../what-a-run-reads.ts";
import { says } from "../../what-a-text-says.ts";
import { added, chosen, isFree, otherMeasure, withChoiceBeside } from "../a-choice-beside-an-answer.ts";
import { firstOf, poorSet } from "../what-is-wrong-with-a-draft.ts";

export const MEASURES = "customer-management-measures";
export const measuresQuestion = "Which measures show how well customers are kept, and at what reading does the business act?";
/** The words a measure uses for its reading and its target, and for a target nobody can set. */
export const ACTS = "the business acts when", TARGET = "The target is", NO_TARGET = "No target is set", NO_NEED = "No segment that comes first says what its customers need";
/** The words for what the support cases on record can show. The reasons say one of them and no other. */
export const CASES = {
  timed: "The support cases on record hold both times",
  untimed: "No support case has the time of its first response yet",
  none: "No support case is on record yet",
} as const;
/** The most cases a choice cites and a worker is shown, the latest first. The measure rests on no one case. */
const MOST = 20;

/** The segments that come first and say what their customers need. */
const first = (f: Facts): readonly Segment[] => all(f, Segment).filter((s) => s.status !== "retired" && s.priority === "primary" && (s.profile?.needs?.length ?? 0) > 0);
const needs = (f: Facts): readonly string[] => first(f).flatMap((s) => s.profile?.needs ?? []);
const cases = (f: Facts): readonly SupportCase[] => all(f, SupportCase).toSorted((a, b) => b.opened.localeCompare(a.opened) || a.id.localeCompare(b.id));
const timed = (f: Facts): readonly SupportCase[] => cases(f).filter((c) => !!c.first_response);
const caseWords = (f: Facts): string => CASES[timed(f).length ? "timed" : cases(f).length ? "untimed" : "none"];

export const customerDecision = (f: Facts): DecisionRecord | undefined => all(f, DecisionRecord).find((d) => d.id === MEASURES);
export const customerInputs = (f: Facts): Readonly<Record<string, unknown>> => ({
  segments: first(f).map((s) => ({ id: s.id, name: s.name, needs: s.profile?.needs })),
  cases: cases(f).slice(0, MOST).map((c) => ({ id: c.id, opened: c.opened, first_response: c.first_response ?? null })),
  say_of_cases: caseWords(f),
});
export const customerEvidence = (f: Facts): string[] => [...first(f).map((s) => fileOf(Segment, s.id)), ...timed(f).slice(0, MOST).map((c) => fileOf(SupportCase, c.id))];

const labelProblem = (label: string, f: Facts): string | null => {
  const target = says(label, TARGET);
  return firstOf([!says(label, ACTS) && `it does not say when "${ACTS}"`, target && !needs(f).length && "it sets a target, and no need on record gives one", !target && !says(label, NO_TARGET) && `it says neither "${TARGET}" nor "${NO_TARGET}"`]);
};
const whyProblem = (why: string, f: Facts): string | null => firstOf([
  ...needs(f).map((n) => !says(why, n) && `no choice says in the words of the segment what its customers need, "${n}"`),
  needs(f).length === 0 !== says(why, NO_NEED) && (needs(f).length ? `it says "${NO_NEED}", and one does` : `it does not say "${NO_NEED}"`),
  ...Object.values(CASES).map((w) => (w === caseWords(f)) !== says(why, w) && (w === caseWords(f) ? `it does not say "${w}"` : `it says "${w}", and that is not so`)),
]);
/** What is wrong with the choices, by the records as they are now, or null. */
export const customerProblem = (d: DecisionRecord, f: Facts): string | null => firstOf([
  poorSet(d), ...ours(d).map((c) => { const p = labelProblem(c.label, f); return p && `the choice ${c.id}: ${p}`; }), whyProblem(ours(d).map((c) => c.why ?? "").join(" "), f),
]);

/** The choice a person made, by its id without the day, and that id with today's. */
const newId = (f: Facts, d: DecisionRecord): string => `${(chosen(d)?.id ?? "measure-chosen").replace(/-\d{4}-\d\d-\d\d$/, "")}-${f.today}`;
const inForce = (d: DecisionRecord): string => chosen(d)?.label ?? d.answer ?? "";
/** The settled question, when customers have a need by now that no choice on it was drafted for. A choice somebody turned down is not offered again, and other cases change no measure. */
export const needsNewTarget = (f: Facts): DecisionRecord | null => {
  const d = customerDecision(f), whys = (d?.candidates ?? []).map((c) => c.why ?? "").join(" ");
  return d?.status === "decided" && isFree(d, newId(f, d)) && needs(f).some((n) => !says(whys, n)) ? d : null;
};
export const newTargetInputs = (f: Facts, d: DecisionRecord): Readonly<Record<string, unknown>> => ({ chosen: inForce(d), ...customerInputs(f) });
/** What is wrong with the choice a draft adds beside the one a person made, or null. */
export const newTargetProblem = (d: DecisionRecord, f: Facts): string | null => {
  const was = customerDecision(f), c = was && added(d, was);
  return !was || !c ? "add one choice and no more" : firstOf([labelProblem(c.label, f), whyProblem(c.why ?? "", f), otherMeasure(inForce(was), c.label)]);
};
/** The settled question with that choice on it, under an id code gives it. */
export const withNewTarget = (d: DecisionRecord, f: Facts): DecisionRecord => {
  const was = customerDecision(f), c = was && added(d, was);
  return was && c ? { ...was, ...withChoiceBeside(was, c, newId(f, was), customerEvidence(f)) } : d;
};
