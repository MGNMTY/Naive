// The production wiring of timeline event versions (B1 open work 2, EE-391, EE-482): the event versions
// appendJournal stamps on write, the upcasted view every production read of the timeline returns, and the
// `naive box pin move` command, which moves a box's release pin through moveBoxReleasePin.
//
// A migration never rewrites a timeline line. Each event is written at its version, reads upcast old events on
// the fly, and a person's explicit release pin move is refused while any uncovered event lacks an unbroken
// upcaster chain to the target version. Each explicit move cuts exactly one Ed25519-signed snapshot, and no
// snapshot is ever cut on a schedule or every N events (EE-482).

import { Effect } from "effect";
import { Refused, type IoError, type ParseError } from "../../core/effect/errors.ts";
import type { Timeline } from "./timeline.ts";
import { registerUpcaster, type UpcasterRegistry, type UpcasterStep } from "./upcasters.ts";

/**
 * The upcaster steps this release ships, the registry production reads and `naive box pin move` share.
 * It starts empty: each pull request that changes an event type registers its pure v -> v + 1 step here.
 */
let shipped: UpcasterRegistry = { steps: new Map() };

/** Registers one shipped pure v -> v + 1 upcaster. A step that is not v -> v + 1, or a duplicate, is ignored. */
export function registerProductionUpcaster(step: UpcasterStep): void {
  const next = registerUpcaster(shipped, step);
  if (next.ok) shipped = next.registry;
}

/** The shipped upcaster registry. */
export function productionUpcasters(): UpcasterRegistry {
  return shipped;
}

/**
 * The timeline as production reads it: `readUpcastedTimeline`'s view, from the latest verified signed snapshot,
 * with every event after it upcast to the box's current release pin target versions, in the same line and event
 * order and with every stamp and node kept, so replay and checkpoints read the same places. With no release pin
 * moved yet, the target of each kind is the version it is written at, so the read is the raw timeline.
 * The journal bytes on disk are never changed.
 * Not built: returns the timeline as it was read.
 */
export const upcastedTimeline = Effect.fnUntraced(function* (
  _dir: string,
  timeline: Timeline,
): Effect.fn.Return<Timeline, IoError | ParseError | Refused, "naive/VentureFs"> {
  // not built
  return yield* Effect.succeed(timeline);
});

/** What one run of `naive box pin move` hands the command. */
export interface BoxPinMoveArgs {
  readonly dir: string;
  readonly args: readonly string[];
}

/**
 * `naive box pin move --to <release> --targets <kind=version,...> --by <person> [--venture <dir>] [--json]`.
 * Signs the person's act with the key the laptop holds for that person, calls `moveBoxReleasePin` with the
 * shipped upcaster registry, and prints the release pin and the signed snapshot it cut. It refuses, writing
 * nothing, when the act is not a person's, when the person holds no key, and when any uncovered event lacks an
 * unbroken upcaster chain to its target version, naming the event kind and the missing step. Each admitted move
 * cuts exactly one signed snapshot with cut_reason explicit-release-pin-move.
 * Not built: refuses every call.
 */
export const boxPinMove = Effect.fnUntraced(function* (
  input: BoxPinMoveArgs,
): Effect.fn.Return<{ readonly status: number; readonly out: string }, IoError | ParseError, "naive/VentureFs"> {
  // not built
  void input;
  return yield* Effect.succeed({ status: 1, out: "naive box pin move is not built\n" });
});

