import { Effect } from "effect";
import type { FixedAsset } from "../../../records/types/records.d.ts";
import { recordsIn } from "../what-the-rules-read.ts";

/**
 * The equipment, tooling and test gear a build depends on: the assets the register holds under production or lab
 * equipment that have not been disposed of. The register holds only what the venture owns, leases, was given or
 * borrows, so an asset on it is equipment the venture holds.
 */
export const buildEquipment = Effect.fn("buildEquipment")(function* (dir: string) {
  return (yield* recordsIn<FixedAsset>(dir, "assets/register"))
    .map((a) => a.record)
    .filter((a) => (a.category === "production-equipment" || a.category === "lab-equipment") && a.status !== "disposed");
});
