// 6.2.3.5 "Analyze customer complaints and response/redressal".
// Counting the complaints by recorded cause, the days each took to redress, and every cause behind more than one is
// arithmetic over the cases. How many customers accepted the redress has no source, so the rule says so.

import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { casesOf, counted, hoursBetween, tally } from "../../../support-records.ts";

/** The complaints by cause, the days each took to redress, and every cause behind more than one of them. */
export const analyzeComplaints = {
  element: "6.2.3.5",
  from: "customer-service/6-2-3-manage-customer-complaints",
  step: "analyze-complaints",
  kind: "body",
  run: Effect.fn("analyzeComplaints")(function* (ctx: StepContext) {
    const complaints = (yield* casesOf(ctx.dir)).filter((c) => c.kind === "complaint");
    if (!complaints.length) return { ok: true, why: "the business records no case of kind complaint, so there is nothing to count" };
    const causes = tally(complaints, (c) => c.root_cause ?? "cause not recorded");
    const days = complaints.map((c) => ({ id: c.id, days: hoursBetween(c.opened, c.resolved) })).filter((d): d is { id: string; days: number } => d.days !== null);
    const unresolved = complaints.length - days.length;
    const again = causes.filter(([cause, n]) => n > 1 && cause !== "cause not recorded").map(([cause, n]) => `${cause} (${n})`);
    return {
      ok: true,
      why: `${complaints.length} complaints, by cause ${counted(causes)}; days from complaint to redress `
        + (days.length ? days.map((d) => `${d.id} ${(d.days / 24).toFixed(1)}`).join(", ") : "none, no complaint is resolved yet")
        + `${unresolved ? `, ${unresolved} not resolved yet` : ""}; `
        + (again.length ? `causes behind more than one complaint: ${again.join(", ")}` : "no cause produced more than one complaint")
        + "; how many customers accepted the redress has no source, because the support case records no acceptance",
    };
  }),
} satisfies CodeStep;
