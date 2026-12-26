// 3.4.4: the one question on how sales are measured. A reading is set against the goal's own target, so no figure is copied
// here and a new target makes no wording old. A new owner does, and so does another goal.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ours } from "../../reasons-and-choices.ts";
import { all, fileOf } from "../../what-a-run-reads.ts";
import { names, says } from "../../what-a-text-says.ts";
import { chosen, otherMeasure } from "../a-choice-beside-an-answer.ts";
import { moneyIn } from "../money-in-a-text.ts";
import { firstOf, poorSet } from "../what-is-wrong-with-a-draft.ts";
import { servedGoal } from "./sales-goals.ts";

export const MEASURES = "sales-measures";
export const measuresQuestion = "Which measures show how sales are doing, and at what reading does the business act?";
/** The words a measure uses for its reading, and for who answers for it. */
export const ACTS = "The business acts when", ANSWERS = "answers for it", UNNAMED = "Who answers for it is still to be named";

export const measuresDecision = (f: Facts): DecisionRecord | undefined => all(f, DecisionRecord).find((d) => d.id === MEASURES);
export const measuresInputs = (f: Facts): Readonly<Record<string, unknown>> => {
  const g = servedGoal(f);
  return { goal_with_a_target: g?.target ? g.goal.id : null, owner: g?.goal.owner ?? null };
};
export const measuresEvidence = (f: Facts): string[] => { const g = servedGoal(f); return g ? [fileOf(Goal, g.goal.id)] : []; };

/** What is wrong with the wording of one set of measures, or null. */
const labelProblem = (label: string, f: Facts): string | null => {
  const g = servedGoal(f), owner = g?.goal.owner;
  return firstOf([
    !says(label, ACTS) && `it does not say when "${ACTS}"`,
    owner ? !says(label, `${owner} ${ANSWERS}`) && `it does not say "${owner} ${ANSWERS}"` : !says(label, UNNAMED) && `it does not say "${UNNAMED}"`,
    g?.target ? !names(label, g.goal.id) && `it does not set a reading against the goal ${g.goal.id}` : g !== null && names(label, g.goal.id) && `it names the goal ${g.goal.id}, which has no target in money and a date still to come`,
    moneyIn(label).length > 0 && "it copies a sum of money, which goes out of date when the goal changes",
  ]);
};
/** What is wrong with the choices, by the records as they are now, or null. */
export const measuresProblem = (d: DecisionRecord, f: Facts): string | null => firstOf([poorSet(d), ...ours(d).map((c) => { const p = labelProblem(c.label, f); return p && `the choice ${c.id}: ${p}`; })]);

const inForce = (d: DecisionRecord): string => chosen(d)?.label ?? d.answer ?? "";
/** Whether a wording says something of the goal or its owner that is no longer so. What a person worded without either is never old. */
const isOld = (text: string, f: Facts): boolean => {
  const g = servedGoal(f), owner = g?.goal.owner, open = says(text, UNNAMED);
  return (owner ? open || (says(text, ANSWERS) && !says(text, `${owner} ${ANSWERS}`)) : !open && says(text, ANSWERS)) || all(f, Goal).some((x) => x.id !== (g?.target ? g.goal.id : null) && names(text, x.id));
};
/** The settled question whose choice needs new wording that nobody has offered yet. Wording a person put forward is left to them. */
export const needsNewWording = (f: Facts): DecisionRecord | null => {
  const d = measuresDecision(f), waits = d?.proposed;
  if (d?.status !== "decided" || !isOld(inForce(d), f)) return null;
  return !waits || (waits.drafted_by["kind"] === "agent" && isOld(waits.answer, f)) ? d : null;
};
export const newWordingInputs = (f: Facts, d: DecisionRecord): Readonly<Record<string, unknown>> => ({ chosen: inForce(d), ...measuresInputs(f) });
/** What is wrong with the new wording of a choice, or null. */
export const newWordingProblem = (d: DecisionRecord, f: Facts): string | null => {
  const was = measuresDecision(f), now = d.proposed?.answer;
  return !was || !now ? "it gives no new wording" : firstOf([labelProblem(now, f), otherMeasure(inForce(was), now)]);
};
