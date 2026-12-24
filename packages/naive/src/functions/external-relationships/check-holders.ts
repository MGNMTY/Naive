import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { holdersBesidesFounders } from "./what-the-rules-read.ts";

/** Somebody outside the founders holds the venture, so there is an investor to write the month's update to. */
export const checkHolders = Effect.fn("checkHolders")(function* (ctx: StepContext) {
  const held = yield* holdersBesidesFounders(ctx.dir);
  if (held.length) return { ok: true, why: `${held.length} hold${held.length === 1 ? "s" : ""} the venture besides its founders: ${held.join("; ")}` };
  return { ok: false, why: "nobody holds equity, a SAFE or a note in the venture besides its founders, by the ownership record or the investor records, so there is no investor update to draft" };
});

/** The rule the monthly investor update runs. */
export const checkHoldersRule: CodeStep = { element: null, from: "external-relationships/monthly-investor-update", step: "check-holders", kind: "body", run: checkHolders };
