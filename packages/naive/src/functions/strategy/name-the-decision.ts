import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { recordsUnder } from "../../engine/workflow-facts.ts";
import type { DecisionRecord } from "../../records/types/records.d.ts";

/** The record types an open decision may settle for this review to serve it. */
const BEARS_ON = new Set(["competitor", "competitor-signals", "product", "icp", "problem", "bet", "value-proposition"]);

/** The open decisions the review serves: those whose record is one a competitor bears on. */
export const nameTheDecision = Effect.fn("nameTheDecision")(function* (ctx: StepContext) {
  const open = (yield* recordsUnder<DecisionRecord>(ctx.dir, "decisions", ".decision.json"))
    .map((d) => d.record)
    .filter((d) => d.status === "open" && BEARS_ON.has(d.decides?.record ?? ""));
  if (!open.length) return { ok: true, why: "no open decision settles a competitor, product, customer profile, problem, bet or value proposition, so this review only brings the competitor records up to date" };
  const named = open.map((d) => `${d.id}${d.due ? ` (due ${d.due.slice(0, 10)})` : ""}`).join(", ");
  return { ok: true, why: `the review serves ${open.length} open decision${open.length === 1 ? "" : "s"}: ${named}` };
});

/** The rule the competitor review runs. */
export const nameTheDecisionRule: CodeStep = { element: null, from: "strategy/competitor-review", step: "name-the-decision", kind: "body", run: nameTheDecision };
