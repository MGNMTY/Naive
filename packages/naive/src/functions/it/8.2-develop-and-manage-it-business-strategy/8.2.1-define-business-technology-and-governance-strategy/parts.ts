// What 8.2.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_2_1_3 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { all, answerOf, decisionIn, standing, state, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

const STRATEGY = "digital-strategy";
/** The strategy that holds, or the next one once a person has withdrawn the last. */
const strategyNow = (f: Facts): string => {
  const gone = all(f, DecisionRecord).filter((d) => (d.id === STRATEGY || d.id.startsWith(`${STRATEGY}-`)) && state(d) === "withdrawn").length;
  return gone ? `${STRATEGY}-${gone + 1}` : STRATEGY;
};
/** The work the founder put first, by its name in the answer. What follows the words "left out" is not chosen, and an answer that names no work narrows nothing. */
const chosen = (d: Rec | undefined, work: readonly Rec[]): readonly Rec[] => {
  const first = (answerOf(d) ?? "").split(/left out/i)[0]!.toLowerCase(), said = work.filter((p) => wordsAt(p, "name").some((n) => first.includes(n.toLowerCase())));
  return said.length ? said : work;
};

export const digitalStrategy: readonly [Writing, How] = [specOf(writing, E8_2_1_3), {
  title: "Define and communicate digital transformation strategy",
  parts: {
    [DecisionRecord.id]: {
      prompt: "The founder has to choose which kinds of work move to software and agents first. Set out the question and the areas that could go first, each named as the business names the work. Do not choose for them.",
      items: (read, f) => [{ about: strategyNow(f), settled: { decides: { record: StrategicInitiative.id } }, from: [[Goal, standing(read(Goal))], [Process, standing(read(Process))], [Constraints, read(Constraints)]] }],
      question: "Which kinds of work should move to software and agents first, in what order, and why? Name them as they are listed. Put what stays as it is after the words \"left out\".",
      yes: () => ({ status: "decided" }),
    },
    [StrategicInitiative.id]: {
      prompt: "Plan the change of one kind of work to a new way of doing it, by software or by agents. Say which work it is and what it moves to, and which goals it helps. Do not plan a move from an old system to a new one. Where the work itself was taken back, let the name say so.",
      items: (read, f) => {
        const d = decisionIn(f, DecisionRecord, strategyNow(f)), goals = standing(read(Goal));
        // Until the founder has answered there is no area to plan.
        if (d !== undefined && answerOf(d) === undefined) return [];
        // Work that was taken back is planned no more, and a plan for it that stands has to say so.
        const work = read(Process).filter((p) => standing([p]).length > 0 || all(f, StrategicInitiative).some((i) => i.id === `digital-${p.id}`));
        return read(Process).length ? chosen(d, work).map((p) => ({ about: `digital-${p.id}`, from: [[Process, [p]], [Goal, goals]] })) : [{ about: "digital-first-area", from: [[Goal, goals]] }];
      },
      question: "Who answers for this change, what will be true at the end of each stage, and by what day?",
    },
  },
}];
