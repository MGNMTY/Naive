import { Effect } from "effect";
import type { StepContext } from "../../engine/program/code.ts";
import { recordsUnder } from "../../engine/workflow-facts.ts";
import type { Opportunity } from "../../records/types/records.d.ts";

export const closed = Effect.fnUntraced(function* (ctx: StepContext) {
  return (yield* recordsUnder<Opportunity>(ctx.dir, "sales/opportunities")).map((o) => o.record).filter((o) => (o.pipeline_stage === "won" || o.pipeline_stage === "lost") && o.outcome);
});
