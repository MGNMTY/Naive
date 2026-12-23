// The records of a business read from its timeline, through the `Records` service (../../store/records.ts). Design for
// the kernel, not wired: no host of a business builds it yet.
//
// A record's value is the fold of what the lines that touched its node changed. Every read goes through the lines from
// the first, a page at a time, and keeps only the records it was asked for. It reads what the host shows, so a line
// that is not stored outside the host yet is not read, and no reader hears of a line that a restore could take away.
// The timeline says who is erased. A key that does not answer says nothing, so without an erasure's line it is a fault.
import { type DateTime, Effect, Layer } from "effect";
import { Cipher } from "../../../../kernel/src/ports/cipher.ts";
import { TimelineHost } from "../../../../kernel/src/ports/timeline-shipping.ts";
import type { EnvelopeEvent, Line } from "../../../../kernel/src/ports/timeline.ts";
import { Records, type RecordsShape } from "../../store/records.ts";

/** What the lines alone do not say, and the business's node kinds do. */
export interface Meaning {
  /** The keys of the people a moved line erases. */
  readonly erases: (line: Line) => readonly string[];
  /** Whether an event moves its node, or corrects what it holds and moves no state. Only a read `on` a time asks. */
  readonly moves: (event: typeof EnvelopeEvent.Type) => boolean;
}
/** What the business had recorded by `known`, counting what was so by `on`. Without them, everything it has shipped. */
export interface AsOf { readonly known?: DateTime.DateTime; readonly on?: DateTime.DateTime }

/** The reader of the business this host keeps. */
export const timelineRecords = Effect.fnUntraced(function* (meaning: Meaning, at: AsOf = {}): Effect.fn.Return<RecordsShape, never, "kernel/TimelineHost" | "kernel/Cipher"> {
  yield* TimelineHost;
  yield* Cipher;
  void meaning; void at;
  return { get: () => Effect.die("not written yet"), list: () => Effect.die("not written yet") };
});

/** `Records` for one entry point, over the timeline this host keeps. */
export const TimelineRecords = (meaning: Meaning, at: AsOf = {}) => Layer.effect(Records, timelineRecords(meaning, at));
