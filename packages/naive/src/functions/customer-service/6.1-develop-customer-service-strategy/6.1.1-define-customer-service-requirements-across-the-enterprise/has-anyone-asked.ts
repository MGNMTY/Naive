// 6.1.1 "Define customer service requirements across the enterprise".
// Whether the business needs support set up yet, read from its phase and its cases. A phase that cannot be read is
// unknown, so the rule holds rather than drop work nobody asked it to drop.

import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { PHASES } from "../../../../engine/premise-graph.ts";
import { atOrAfter, phaseOf } from "../../../../engine/workflow-facts.ts";
import { casesOf, isOpenCase } from "../../support-records.ts";

/** What the phase alone settles: it holds in Beachhead or later or when unknown, and null means read the cases. */
const byPhase = Effect.fnUntraced(function* (dir: string) {
  const phase = yield* phaseOf(dir);
  if (phase === null || !PHASES.includes(phase)) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  return atOrAfter(phase, "beachhead") ? { holds: true, why: "The business is in Beachhead or later." } : null;
});

/** Whether the business is in Beachhead or later, or a customer has asked for help. */
export const beachheadOrAnyCase = {
  element: "6.1.1",
  from: "customer-service/intake",
  step: "ask-channels",
  kind: "test",
  run: Effect.fn("beachheadOrAnyCase")(function* (ctx: StepContext) {
    const settled = yield* byPhase(ctx.dir);
    if (settled) return settled;
    const cases = yield* casesOf(ctx.dir);
    return cases.length
      ? { holds: true, why: `${cases.length} customer${cases.length === 1 ? " has" : "s have"} already asked for help.` }
      : { holds: false, why: "The business is before Beachhead and no customer has asked for help." };
  }),
} satisfies CodeStep;

/** Whether the business is in Beachhead or later, or a customer question, problem or complaint is open now. */
export const beachheadOrOpenCase = {
  element: "6.1.1",
  from: "customer-service/intake",
  step: "ask-open-cases",
  kind: "test",
  run: Effect.fn("beachheadOrOpenCase")(function* (ctx: StepContext) {
    const settled = yield* byPhase(ctx.dir);
    if (settled) return settled;
    const open = (yield* casesOf(ctx.dir)).filter(isOpenCase);
    return open.length
      ? { holds: true, why: `${open.length} case${open.length === 1 ? " is" : "s are"} open now.` }
      : { holds: false, why: "The business is before Beachhead and no case is open." };
  }),
} satisfies CodeStep;
