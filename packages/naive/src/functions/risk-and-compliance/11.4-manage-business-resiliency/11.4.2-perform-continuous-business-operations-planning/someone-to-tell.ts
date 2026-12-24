import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../engine/workflow-facts.ts";
import type { DataMaster, Obligation } from "../../../../records/types/records.d.ts";

/** The business has someone to tell during an outage: a customer record, or a live duty to notify. */
export const someoneToTell = Effect.fn("someoneToTell")(function* (ctx: StepContext) {
  const customers = yield* recordsUnder<DataMaster>(ctx.dir, "customers");
  const notices = (yield* recordsUnder<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record).filter((o) => o.status === "upcoming" && o.kind === "notice");
  if (customers.length) return { holds: true, why: `the business holds ${customers.length} customer record${customers.length === 1 ? "" : "s"}` };
  if (notices.length) return { holds: true, why: `${notices.length} live obligation${notices.length === 1 ? "" : "s"} require a notice: ${notices.map((o) => o.id).join(", ")}` };
  return { holds: false, why: "the business holds no customer record and no live obligation to notify anyone, so there is nobody to tell" };
});

/** The rule element 11.4.2 runs. */
export const planTheNoticesRule: CodeStep = { element: "11.4.2", from: "risk-and-compliance/11-4-2-perform-continuous-business-operations-planning", step: "plan-the-notices", kind: "test", run: someoneToTell };
