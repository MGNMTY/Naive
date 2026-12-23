import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { recordsUnder } from "../../engine/workflow-facts.ts";
import { now } from "../../platform/clock.ts";
import type { Obligation } from "../../records/types/records.d.ts";

/** How a miss ranks: not curable first, then a late fee, then curable, then an obligation that does not say. */
const CURE_RANK: Record<string, number> = { "not-curable": 0, "late-fee": 1, curable: 2 };

const rank = (o: Obligation): number => CURE_RANK[o.cure ?? ""] ?? 3;

/** The day the calendar raises an obligation: twice its preparation days before it is due. Pure. */
export const alertDate = (o: Obligation): string =>
  new Date(Date.parse(`${o.due_date}T00:00:00Z`) - 2 * o.prep_days * 86400000).toISOString().slice(0, 10);

/** Every upcoming obligation whose alert date has passed, the ones that cannot be cured first, then by due date. */
export const findDue = Effect.fn("findDue")(function* (ctx: StepContext) {
  const today = now().toISOString().slice(0, 10);
  const all = (yield* recordsUnder<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record);
  const due = all.filter((o) => o.status === "upcoming" && alertDate(o) <= today)
    .toSorted((a, b) => rank(a) - rank(b) || a.due_date.localeCompare(b.due_date) || a.id.localeCompare(b.id));
  if (!due.length) return { ok: true, why: `none of the ${all.length} obligations in the register is past its alert date on ${today}` };
  const named = due.map((o) => `${o.id} (${o.cure ?? "no cure recorded"}, due ${o.due_date}, raised ${alertDate(o)}, owner ${o.owner})`).join("; ");
  return { ok: true, why: `${due.length} of ${all.length} obligations are past their alert date on ${today}, most urgent first: ${named}` };
});

/** The rule the weekly compliance check runs. */
export const findDueRule: CodeStep = { element: null, from: "risk-and-compliance/weekly-compliance-check", step: "find-due", kind: "body", run: findDue };
