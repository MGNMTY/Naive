import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import type { ServiceOffer } from "../../records/types/records.d.ts";
import { PHASE_UNKNOWN, engagements, phaseOf, reached, recordsIn } from "./what-the-rules-read.ts";

/** The business's service offers. */
export const offers = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<ServiceOffer>(dir, "service-delivery/offers")).map((o) => o.record);
});

/** The business is in Beachhead or later, or it already sells a service: an offer is offered, or an engagement runs. */
export const sellsAService = Effect.fn("sellsAService")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "beachhead")) return { holds: true, why: `the business is in ${at}, Beachhead or later` };
  const offered = (yield* offers(ctx.dir)).filter((o) => o.status === "offered");
  const live = (yield* engagements(ctx.dir)).filter((e) => e.status === "active");
  if (!offered.length && !live.length) return { holds: false, why: `the business is in ${at} and sells no service yet: no offer is offered and no engagement is active` };
  return { holds: true, why: `the business is in ${at} and already sells a service: ${offered.length} offer${offered.length === 1 ? "" : "s"} offered and ${live.length} engagement${live.length === 1 ? "" : "s"} active` };
});

/** The rule the intake runs. */
export const askOffersRule: CodeStep = { element: null, from: "service-delivery/intake", step: "ask-offers", kind: "test", run: sellsAService };
