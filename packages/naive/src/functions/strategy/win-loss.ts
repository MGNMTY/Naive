import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import type { Opportunity } from "../../records/types/records.d.ts";
import { closed } from "./what-the-rules-read.ts";

/** Won and lost sales by competitor and by kind of reason. */
export const winLoss = Effect.fn("winLoss")(function* (ctx: StepContext) {
  const all = yield* closed(ctx);
  const tally = (key: (o: Opportunity) => string) => {
    const n = new Map<string, number>();
    for (const o of all) n.set(key(o), (n.get(key(o)) ?? 0) + 1);
    return [...n].map(([k, v]) => `${k} ${v}`).join(", ");
  };
  const won = all.filter((o) => o.pipeline_stage === "won").length;
  return { ok: true, why: `${won} won and ${all.length - won} lost with a reason; by competitor: ${tally((o) => o.outcome?.competitor ?? "none named")}; by reason: ${tally((o) => o.outcome?.category ?? "uncategorized")}` };
});

/** The rule the competitor review runs. */
export const winLossRule: CodeStep = { element: null, from: "strategy/competitor-review", step: "win-loss", kind: "body", run: winLoss };
