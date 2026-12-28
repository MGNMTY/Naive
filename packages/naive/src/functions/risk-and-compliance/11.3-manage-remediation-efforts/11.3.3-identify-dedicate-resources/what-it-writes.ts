// What activity 11.3.3 writes: one question on what each repair needs, and after a yes a request for the budget line and one for the hours.

import { Effect } from "effect";
import { Budget } from "../../../../records/types/budget.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { E11_3_3 } from "../../handles.ts";
import { writing, type Outcome, type Waits, type WhatItWrites } from "../../what-an-activity-writes.ts";
import { held, requests } from "../../what-the-rules-share.ts";

/** The two answers a person can give. The first is the yes. */
export const RESOURCES = ["Set it aside", "Not now"] as const;

/** Where one repair stands: ended or paused, not to be weighed yet, to be asked about, or asked about, with whether the answer was yes. */
export type Stands =
  | { readonly at: "off" }
  | { readonly at: "no-plan"; readonly waits: Waits }
  | { readonly at: "to-ask"; readonly hours: number; readonly by: string }
  | { readonly at: "asked"; readonly question: DecisionRecord; readonly yes: boolean };

/** The id of the one question about a repair. */
export const questionFor = (repair: CorrectiveAction): string => `set-aside-for-${repair.id}`;

/** Where a repair stands. Plain and not an Effect, because the program's exit reads it too and an exit check is a plain function. A step already done needs nothing more. */
export const standing = (repair: CorrectiveAction, decisions: readonly DecisionRecord[]): Stands => {
  if (repair.status === "on-hold" || repair.status === "cancelled" || repair.status === "completed") return { at: "off" };
  const question = decisions.find((d) => d.id === questionFor(repair));
  if (question) return { at: "asked", question, yes: question.status === "decided" && question.answer === RESOURCES[0] };
  const left = repair.steps.filter((s) => s.done === undefined);
  if (!left.length) return { at: "off" };
  const hours = left.flatMap((s) => s.hours ?? []), [by] = left.flatMap((s) => s.due ?? []).toSorted();
  return hours.length && by !== undefined ? { at: "to-ask", hours: Number(hours.reduce((n, h) => n + h, 0).toFixed(2)), by } : { at: "no-plan", waits: { type: CorrectiveAction.id, why: `The repair "${repair.title}" cannot be weighed until a step says its hours and a step says its day.` } };
};

/** The cash there is, in whole money. The summary holds the currency's smallest unit, which is a cent for a dollar and a yen for a yen. */
const cashThereIs = (money: MoneySummary | undefined): Effect.Effect<string> => Effect.sync(() => {
  if (!money) return "What cash there is is not known, because there is no money summary.";
  const { amount, currency } = money.cash, digits = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return `The business held ${Math.floor(amount / 10 ** digits)} ${currency} in cash on ${money.as_of.slice(0, 10)}.`;
});

export const askForWhatARepairNeeds: WhatItWrites = {
  element: E11_3_3,
  does: "Opens one decision on whether to set aside the money and people a repair needs. Once a person says yes, it asks for the budget line and the hours. It gives the cash in whole money, because the summary holds cents.",
  writes: [writing(DecisionRecord, "id", "question", "status", "decides", "options", "due", "note"), writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [CorrectiveAction, MoneySummary, DecisionRecord, Request],
  inputs: {
    missing: "With no money summary the question is still asked, and says that what cash there is is not known.",
    poor: "A repair none of whose steps says its hours or its day cannot be weighed, so nothing is asked and it waits on the plan.",
    changed: "A plan that changes after the question was put leaves the question as it stands. Whether it is asked again waits for the rule on running over an approved record, which nobody has settled.",
    taken_back: "A repair that is on hold, cancelled or completed is asked about no further, even after a yes. A no raises no request.",
  },
  work: Effect.fnUntraced(function* (facts) {
    const [money] = yield* held(facts, MoneySummary), note = yield* cashThereIs(money);
    const decisions = yield* held(facts, DecisionRecord);
    const repairs = (yield* held(facts, CorrectiveAction)).map((repair) => ({ repair, stands: standing(repair, decisions) }));
    const questions = repairs.flatMap(({ repair, stands }) => stands.at !== "to-ask" ? [] : [{ id: questionFor(repair), value: {
      id: questionFor(repair),
      question: `Should the business set aside the money and the ${stands.hours} hour${stands.hours === 1 ? "" : "s"} of its people that the repair "${repair.title}" needs, the first of it by ${stands.by}?`,
      status: "open", decides: { record: CorrectiveAction.id }, options: [...RESOURCES], due: `${stands.by}T00:00:00Z`, note,
    } }]);
    const asked = yield* requests(facts, E11_3_3, repairs.flatMap(({ repair, stands }) => {
      if (stands.at !== "asked" || !stands.yes) return [];
      const basis = [`${CorrectiveAction.id}/${repair.id}`, `${DecisionRecord.id}/${stands.question.id}`];
      // The hours and the day are the ones the person said yes to, in the question's own words, whatever the plan says now.
      return [
        { wants: Budget, on: { type: CorrectiveAction, id: repair.id }, about: `A budget line for the repair "${repair.title}". A person said yes to: ${stands.question.question}`, basis },
        { wants: People, on: { type: CorrectiveAction, id: repair.id }, about: `The people and their hours for the repair "${repair.title}". A person said yes to: ${stands.question.question}`, basis },
      ];
    }));
    const waits = repairs.flatMap(({ stands }) => stands.at === "no-plan" ? [stands.waits] : []);
    return { records: [...questions, ...asked.records], waits, why: `${questions.length} of ${repairs.length} repairs need a question put, and ${asked.why}` } satisfies Outcome;
  }),
};
