import { Effect } from "effect";
import type { StepContext } from "../../engine/program/code.ts";
import type { FixedAsset, Lease } from "../../records/types/records.d.ts";
import { recordsIn } from "./what-the-rules-read.ts";

/**
 * The test of "the venture owns or leases an asset recorded in the register": the asset register, and the lease
 * register too when `leases` is set, which is what APQC 9.1.4's asset-utilization step asks about.
 */
export const assetsRecorded = (leases: boolean) => Effect.fn("assetsRecorded")(function* (ctx: StepContext) {
  const assets = yield* recordsIn<FixedAsset>(ctx.dir, "assets/register");
  const leased = leases ? yield* recordsIn<Lease>(ctx.dir, "assets/leases") : [];
  const where = [assets.length ? `${assets.length} in the asset register` : "", leased.length ? `${leased.length} in the lease register` : ""].filter(Boolean).join(" and ");
  if (assets.length || leased.length) return { holds: true, why: `the business records ${where}` };
  return { holds: false, why: `the asset register${leases ? " and the lease register hold" : " holds"} nothing, so there is no asset to work on` };
});
