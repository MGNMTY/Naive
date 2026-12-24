import { Effect } from "effect";
import type { StepContext } from "../../engine/program/code.ts";
import type { Supplier } from "../../records/types/records.d.ts";
import { recordsIn } from "./what-the-rules-read.ts";

/**
 * The third-party logistics providers the venture uses. The supplier record says what counts: "a third-party
 * logistics provider (3PL) is warehouse or logistics" (supplier.schema.json, `kind`). A candidate has not been
 * approved and a retired one is gone, so neither holds the venture's goods; a suspended one takes no new order but
 * may still be holding what it has.
 */
export const thirdPartyLogistics = Effect.fn("thirdPartyLogistics")(function* (dir: string) {
  return (yield* recordsIn<Supplier>(dir, "supply-chain/suppliers"))
    .map((s) => s.record)
    .filter((s) => (s.kind === "warehouse" || s.kind === "logistics") && s.status !== "candidate" && s.status !== "retired");
});

/** Whether a third party stores, ships or reorders the venture's goods, read from the supplier list. */
export const usesThirdPartyLogistics = Effect.fn("usesThirdPartyLogistics")(function* (ctx: StepContext) {
  const found = yield* thirdPartyLogistics(ctx.dir);
  if (!found.length) return { holds: false, why: "no supplier in the list is a warehouse or a logistics provider, so no third party stores, ships or reorders the venture's goods on record" };
  return { holds: true, why: `the supplier list holds ${found.length} third-party logistics provider${found.length === 1 ? "" : "s"}: ${found.map((s) => `${s.id} (${s.kind ?? "unstated"})`).join(", ")}` };
});
