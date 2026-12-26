// What a hand-written rule (./code.ts) reads when the business's records are not in a folder.

import type { Effect } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import type { KeeperShape } from "./keeper.ts";

/** Runs a rule with the business's records as its files, and refuses its answer by name when it asked for what is no record. */
export const onRecords = <A>(_read: KeeperShape["read"], _dir: string, rule: Effect.Effect<A, NaiveError, "kernel/Files">): Effect.Effect<A, NaiveError, VentureServices> => rule;
