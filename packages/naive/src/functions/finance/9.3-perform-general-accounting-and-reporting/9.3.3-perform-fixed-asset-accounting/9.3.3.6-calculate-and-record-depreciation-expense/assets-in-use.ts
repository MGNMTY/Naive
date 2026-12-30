import { Effect } from "effect";
import type { FixedAsset } from "../../../../../records/types/records.d.ts";
import { recordsIn } from "../../../what-the-rules-read.ts";

/** The assets of the register that are in use, which is the state the register's own `status` names. */
export const inUse = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<FixedAsset>(dir, "assets/register")).map((a) => a.record).filter((a) => a.status === "in-use");
});
