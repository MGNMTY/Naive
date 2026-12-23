// 6.2.4.2 "Process return and record reason".
// Whether a person has authorized a return or a refund is read from the records that hold an authorization. It says not
// needed only when the business holds neither, because nothing else records one.

import { Effect } from "effect";
import type { DecisionRecord } from "../../../../../records/types/records.d.ts";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../../engine/workflow-facts.ts";
import { casesOf } from "../../../support-records.ts";

/** Whether a person has authorized a return or a refund: a case carries one, or a decision of the business is decided. */
export const refundAuthorized = {
  element: "6.2.4.2",
  from: "customer-service/6-2-4-process-returns",
  step: "process-return",
  kind: "test",
  run: Effect.fn("refundAuthorized")(function* (ctx: StepContext) {
    const refunded = (yield* casesOf(ctx.dir)).filter((c) => c.refund);
    if (refunded.length) return { holds: true, why: `${refunded.length} case${refunded.length === 1 ? "" : "s"} already record a refund a person approved: ${refunded.map((c) => c.id).join(", ")}` };
    const decided = (yield* recordsUnder<DecisionRecord>(ctx.dir, "decisions", ".decision.json")).map((d) => d.record).filter((d) => d.status === "decided" && d.decided_by);
    if (!decided.length) return { holds: false, why: "no case records a refund and the business has decided no decision, so nobody has authorized a return or a refund" };
    return { holds: true, why: `no case records a refund yet, and the business holds ${decided.length} decided decision${decided.length === 1 ? "" : "s"} (${decided.map((d) => d.id).join(", ")}); read whether one of them authorizes a return` };
  }),
} satisfies CodeStep;
