// What a process says before anything else (`ProgramDef.first`), from the records as they stand when a person looks.

import { Effect } from "effect";
import { now, zoneOf } from "../../platform/clock.ts";
import { placeOf } from "./acts.ts";
import { type Program, type Rec } from "./program.ts";
import { Keeper } from "./keeper.ts";

/** What one place gave: its records, or why they could not be read. */
type Read = { readonly place: string; readonly rs: readonly Rec[]; readonly lost: readonly string[] };

/** The lines a person has to see first at this process now, none for most. A record that cannot be read is said, and the rest is still read, so a slip in one file never makes an outage look like a quiet day. */
export const firstLines = Effect.fnUntraced(function* (dir: string, p: Program) {
  const first = p.first;
  if (!first) return [];
  const at = now(), keeper = (yield* Keeper)(dir);
  return yield* Effect.forEach(first.reads.map(placeOf), (place) => keeper.read(place).pipe(
    Effect.map((rs): Read => ({ place, rs, lost: [] })),
    Effect.catch((e) => Effect.succeed<Read>({ place, rs: [], lost: [`Naive cannot read ${place}, so what it says here may leave something out: ${e.message}`] })))).pipe(
    Effect.map((all) => [...all.flatMap((r) => r.lost), ...first.says({ today: at.toISOString().slice(0, 10), records: new Map(all.map((r) => [r.place, r.rs])), met: new Set(), verdicts: new Map() }, { at: at.getTime(), zone: zoneOf(dir) })]));
});
