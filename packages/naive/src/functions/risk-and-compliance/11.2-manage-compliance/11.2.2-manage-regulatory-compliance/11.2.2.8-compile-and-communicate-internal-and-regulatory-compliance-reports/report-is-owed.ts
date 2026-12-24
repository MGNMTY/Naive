import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../../engine/workflow-facts.ts";
import type { Obligation } from "../../../../../records/types/records.d.ts";

/** A duty that is met by handing someone a report or a return. */
const REPORTED = new Set(["report", "filing", "tax"]);

/** A live obligation of the register requires a report or a return. */
export const reportIsOwed = Effect.fn("reportIsOwed")(function* (ctx: StepContext) {
  const all = (yield* recordsUnder<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record);
  const owed = all.filter((o) => o.status === "upcoming" && REPORTED.has(o.kind));
  if (!owed.length) return { holds: false, why: `none of the ${all.length} obligations in the register is an upcoming report, filing or return, so no rule obliges the business to report` };
  return { holds: true, why: `${owed.length} upcoming obligation${owed.length === 1 ? "" : "s"} require a report or a return: ${owed.map((o) => `${o.id} (${o.kind}, due ${o.due_date})`).join(", ")}` };
});

/** The rule element 11.2.2.8 runs. */
export const complianceReportsRule: CodeStep = { element: "11.2.2.8", from: "risk-and-compliance/11-2-2-manage-regulatory-compliance", step: "compliance-reports", kind: "test", run: reportIsOwed };
