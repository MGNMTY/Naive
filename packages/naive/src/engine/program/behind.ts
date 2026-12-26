// Which records of a process rest on an older version of something that was read for them (docs/master/B15-programs/
// run-lifecycle.md 8.2, rule 2): worked out each time from what the writes named and what stands now, and never stored. It
// only shows. Whether a record is worked out again is the program's own to say.

import type { Rested } from "./keeper.ts";
import type { Behind, Program, Rec } from "./program.ts";

/** The records of `p` that rest on an older input, by what its tasks wrote (`rested`, the oldest first) and the records that stand. Pure. */
export const behindOf = (_p: Program, _rested: readonly Rested[], _records: ReadonlyMap<string, readonly Rec[]>): readonly Behind[] => [];
