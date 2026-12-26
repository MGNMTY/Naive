// What 8.2.7's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_2_7_1, E8_2_7_6, E8_2_7_7 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { about, all, answerOf, budgetsNow, has, standing, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

export const rulesForTrials: readonly [Writing, How] = [specOf(writing, E8_2_7_1), {
  title: "Establish selection criteria for research initiatives",
  parts: {
    [Policy.id]: {
      prompt: "Ask for the rules an idea for a new technology has to pass before anybody spends time or money trying it. Say which goals a trial may serve and what a trial may never touch. Where the business has drawn no lines yet, say so and rule out real customer data until it has.",
      items: (read) => [{ about: "choosing-technology-to-try", from: [[Goal, standing(read(Goal))], [Constraints, read(Constraints)]] }],
    },
  },
}];

/** The day an answer is needed: two weeks on, while people still remember the trial. */
const inTwoWeeks = (today: string): string => new Date(Date.parse(`${today.slice(0, 10)}T00:00:00Z`) + 14 * 86_400_000).toISOString();

export const takeItUp: readonly [Writing, How] = [specOf(writing, E8_2_7_6), {
  title: "Identify and promote viable concepts",
  parts: {
    [DecisionRecord.id]: {
      prompt: "A technology was tried and the trial was judged. Ask whether the business takes it into daily use. Give three ways with these ids: take-up, another-way for meeting the same need differently, and no-change. Say what speaks for and against, and what the trial left open. Where no goal asks for this technology, say so. Do not choose a way.",
      items: (read, f) => standing(read(PreRegistration)).flatMap((p) => {
        const lessons = about(standing(read(ResearchSynthesis)), "findings[].supported_by", p.id);
        // The lessons of the trial are written before anybody is asked to choose.
        return lessons.length ? [{ about: `use-of-${p.id}`, settled: { decides: { record: ConfigurationItem.id }, due: inTwoWeeks(f.today) }, from: [[PreRegistration, [p]], [ResearchSynthesis, lessons], [Goal, standing(read(Goal))]] as const }] : [];
      }),
      question: "Does the business take this technology into daily use, meet the need another way, or change nothing?",
      yes: () => ({ status: "decided" }),
    },
  },
}];

const projectFor = (d: Rec): string => `bring-in-${d.id}`;
/** Whether a decision was a yes to a technology. One that settles another kind of record, that chose another way, or that has its project already, was not. Neither was one of a named class, or with plain options in place of ways that were weighed, such as the review of a change. */
const wasYes = (d: Rec, f: Facts): boolean => {
  const kinds = wordsAt(d, "decides.record");
  return (!kinds.length || kinds.includes(ConfigurationItem.id)) && !["another-way", "no-change"].includes(answerOf(d) ?? "")
    && (has(d, "candidates") || !["class", "options"].some((p) => has(d, p))) && !all(f, Project).some((p) => p.id !== projectFor(d) && wordsAt(p, "decision").includes(d.id));
};

export const investments: readonly [Writing, How] = [specOf(writing, E8_2_7_7), {
  title: "Develop and plan IT investment projects",
  parts: {
    [Project.id]: {
      prompt: "The business chose to take a technology into use. Draft the project that brings it in: what the business gets, which goal that serves and what has to be there at the end. Where there is no goal or no budget to hold it against, say so in the purpose, and name the months that have no figure.",
      items: (read, f) => read(DecisionRecord).filter((d) => has(d, "answer") && wasYes(d, f)).map((d) => ({ about: projectFor(d), settled: { kind: "it" }, from: [[DecisionRecord, [d]], [Goal, standing(read(Goal))], [Budget, budgetsNow(read(Budget), f)]] })),
      question: "Who answers for what this technology is to bring, in which month does the work start, by what day is it in daily use, and what may it cost at most?",
    },
  },
}];
