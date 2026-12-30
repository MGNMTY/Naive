// 6.5.1.2: how customers scored the help they got last month, complaints apart, and the question that follows when the
// score is past its line. Complaints are measured by 6.5.2.2.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { lastFullMonth, linePassed, meanScore, question, scoredCases, taken } from "../../monthly-measures.ts";
import { pathOf } from "../../../activity-tasks.ts";

export const HANDLING = "handling-satisfaction";
/** The answer that asks something of the product, which 6.5.1.3 follows. */
export const CHANGE_PRODUCT = "change the product";
/** How the id of its question begins. The month it is about follows. */
export const IMPROVE = "improve-handling-";

const answered = (f: Facts) => scoredCases(f).filter((x) => x.about.kind !== "complaint");
const handling = (f: Facts) => taken(f, HANDLING, meanScore(answered(f)));

export const handlingReadings = (f: Facts): readonly Rec[] => handling(f).map((t) => t.reading);
/** What do we change, asked once for a month whose figure is past its line. */
export const handlingQuestions = (f: Facts): readonly Rec[] => handling(f).flatMap(({ figure, asRead }) => {
  const line = linePassed(f, HANDLING, figure.value), about = answered(f).map((x) => x.about), { name } = lastFullMonth(f.today);
  if (line === undefined || !asRead) return [];
  const reasons = [...new Set(about.flatMap((c) => c.reason ?? []))].toSorted();
  return [question(`${IMPROVE}${name}`, `What do we change about the help customers get? ${HANDLING} was ${figure.value} against ${line} in ${name}.`, ["change how we answer", CHANGE_PRODUCT, "leave it"],
    `${HANDLING} was ${figure.value} against ${line}, on ${figure.count} answered${reasons.length ? `, about ${reasons.join(", ")}` : ""}`, [...new Set(about.map((c) => pathOf(SupportCase, c.id)))])];
});
