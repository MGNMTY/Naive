import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { register } from "../what-the-rules-read.ts";

/** Every risk of the register carries its two ranges, an owner and a review date, and no risk sits in a decision instead. */
export const riskProcessFollowed = Effect.fn("riskProcessFollowed")(function* (ctx: StepContext) {
  const { risks, held } = yield* register(ctx.dir);
  const outside: string[] = held.map((d) => `${d.id} holds a risk as an open decision rather than as a record of the register`);
  for (const r of risks) {
    const missing: string[] = [];
    if (typeof r.likelihood?.low !== "number" || typeof r.likelihood?.high !== "number") missing.push("a likelihood range");
    if (typeof r.impact?.low !== "number" || typeof r.impact?.high !== "number") missing.push("an impact range");
    if (!r.owner) missing.push("an owner");
    if (!r.review_date) missing.push("a review date");
    if (missing.length) outside.push(`${r.id} is missing ${missing.join(", ")}`);
  }
  if (outside.length) return { ok: true, why: `${outside.length} of ${risks.length + held.length} risks were not written through the register properly: ${outside.join("; ")}` };
  return { ok: true, why: `all ${risks.length} risks of the register carry a likelihood range, an impact range, an owner and a review date, and no open decision holds a risk instead` };
});

/** The rule element 11.1.2.8 runs. */
export const followTheRiskProcessRule: CodeStep = { element: "11.1.2.8", from: "risk-and-compliance/11-1-2-oversee-and-coordinate-enterprise-risk-management", step: "follow-the-risk-process", kind: "body", run: riskProcessFollowed };
