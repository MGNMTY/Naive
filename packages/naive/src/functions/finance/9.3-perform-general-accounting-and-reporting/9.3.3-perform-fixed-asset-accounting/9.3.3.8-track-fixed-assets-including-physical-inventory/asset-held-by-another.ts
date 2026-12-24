import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { People } from "../../../../../records/types/records.d.ts";
import { readRecord } from "../../../what-the-rules-read.ts";
import { inUse } from "../what-the-rules-read.ts";

/** An asset in use is held by somebody who is no founder of the business, by the people record. */
export const assetHeldByAnother = Effect.fn("assetHeldByAnother")(function* (ctx: StepContext) {
  const people = yield* readRecord<People>(ctx.dir, "people/people.json");
  const founders = new Set((people?.people ?? []).filter((p) => p.founder_file).map((p) => p.id));
  if (!founders.size) return { holds: false, why: "the people record names no founder, so nobody can be told apart from one and no asset is reported as held by another person" };
  const held = (yield* inUse(ctx.dir)).filter((a) => a.custodian && !founders.has(a.custodian));
  if (!held.length) return { holds: false, why: "every asset in use is held by a founder or by nobody, so none is held by another person" };
  return { holds: true, why: `${held.length} asset${held.length === 1 ? " is" : "s are"} held by somebody who is no founder: ${held.map((a) => `${a.id} (${a.custodian})`).join(", ")}` };
});

/** The rule element 9.3.3.8 runs. */
export const trackAssetsRule: CodeStep = { element: "9.3.3.8", from: "finance/9-3-3-perform-fixed-asset-accounting", step: "track-assets", kind: "test", run: assetHeldByAnother };
