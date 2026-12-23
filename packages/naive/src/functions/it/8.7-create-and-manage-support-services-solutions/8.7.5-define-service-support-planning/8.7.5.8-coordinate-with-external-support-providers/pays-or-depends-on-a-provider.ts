import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { activeSpend, liveConnections } from "../../../what-the-rules-read.ts";

/** Whether the business pays an outside provider or depends on one, which is a spend line or a connection. */
export const paysOrDependsOnAProvider = Effect.fn("paysOrDependsOnAProvider")(function* (ctx: StepContext) {
  const spend = yield* activeSpend(ctx.dir);
  const live = yield* liveConnections(ctx.dir);
  if (!spend.length && !live.length) return { holds: false, why: "The business records no spend line it has not cancelled and no connection, so it pays no outside provider and depends on none." };
  return { holds: true, why: `${spend.length} spend line${spend.length === 1 ? "" : "s"} and ${live.length} connection${live.length === 1 ? "" : "s"}; which of them is support is in no record, so read them.` };
});

/** The rule element 8.7.5.8 runs. */
export const externalProvidersRule: CodeStep = { element: "8.7.5.8", from: "it/8-7-5-define-service-support-planning", step: "external-providers", kind: "test", run: paysOrDependsOnAProvider };
