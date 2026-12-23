// The records of a business read from its timeline, through the `Records` service (../../store/records.ts). Design for
// the kernel, not wired: no host of a business builds it yet (not built).
//
// A record's value is the fold of what the lines that touched its node changed. Every read goes through the lines from
// the first, a page at a time, and keeps only the records it was asked for. It reads what the host shows, so a line
// that is not stored outside the host yet is not read, and no reader hears of a line that a restore could take away.
// The timeline says who is erased. A key that does not answer says nothing, so without an erasure's line it is a fault.
import { DateTime, Effect, Layer, Option, Stream } from "effect";
import { type ChainBroken, Cipher, type EnvelopeEvent, type HostStopped, type KeyUnavailable, type Line, type StoreFailed, TimelineHost } from "../../core/effect/timeline-host.ts";
import { type KeptType, type LineRef, type RecordAt, Records, type RecordsError, type RecordsShape, RecordsUnavailable, RecordUnreadable, versionOf } from "../../store/records.ts";
import { parseNodeId } from "./machine.ts";
import { contentOf } from "./payload-parts.ts";
import { openPart, PayloadDamaged, readSealed, type Sealed } from "./payload-sealed.ts";
import { holdsFrom } from "./valid-time.ts";

/** What the lines alone do not say, and the business's node kinds do. */
export interface Meaning {
  /** The keys of the people a moved line erases. */
  readonly erases: (line: Line) => readonly string[];
  /** Whether an event moves its node, or corrects what it holds and moves no state. Only a read `on` a time asks. */
  readonly moves: (event: typeof EnvelopeEvent.Type) => boolean;
}
/** What the business had recorded by `known`, counting what was so by `on`. Without them, everything it has shipped. */
export interface AsOf { readonly known?: DateTime.DateTime; readonly on?: DateTime.DateTime }

/** One node as folded so far, null until something in it holds, and the time its last move holds from. */
interface Node { value: Readonly<Record<string, unknown>> | null; from: string }
/** One record as folded so far: its own node under "", each keyed entry of a section under its key, and the keys its parts
 *  are under. `line` is null until something in it holds. */
interface Folded { line: LineRef | null; readonly nodes: Map<string, Node>; readonly keys: Set<string>; fault: RecordsError | null }

/** An instant as one text, so two of them compare as strings whatever offset each was written with; null when it is none. */
const instant = (text: string): string | null => Option.getOrNull(Option.map(DateTime.make(text), DateTime.formatIso));

/** The reader of the business this host keeps. */
export const timelineRecords = Effect.fnUntraced(function* (meaning: Meaning, at: AsOf = {}): Effect.fn.Return<RecordsShape, never, "kernel/TimelineHost" | "kernel/Cipher"> {
  const host = yield* TimelineHost, cipher = yield* Cipher;
  const known = at.known && DateTime.formatIso(at.known), on = at.on && DateTime.formatIso(at.on);

  /** Every record of a type, or the one of an id, in the order of their ids. */
  const read = Effect.fnUntraced(function* (type: KeptType, only?: string): Effect.fn.Return<readonly RecordAt[], RecordsError> {
    const records = new Map<string, Folded>(), erased = new Set<string>();
    const damaged = (id: string, why: string) => new RecordUnreadable({ record_type: type.id, id, why });
    const unavailable = (message: string, cause: KeyUnavailable | StoreFailed | HostStopped) => new RecordsUnavailable({ record_type: type.id, message, cause });

    /** Folds one event of a line into the record it touched. The first fault stays: a later line cannot mend a record. */
    const fold = Effect.fnUntraced(function* (line: Line, sealed: Sealed | PayloadDamaged, i: number, event: typeof EnvelopeEvent.Type, id: string, part: string) {
      const stated = on === undefined ? "" : instant(line.envelope.time);
      const record = records.get(id) ?? { line: null, nodes: new Map(), keys: new Set(), fault: null };
      const node = record.nodes.get(part) ?? { value: null, from: "" };
      records.set(id, record);
      record.nodes.set(part, node);
      if (stated === null) record.fault ??= damaged(id, `line ${line.seq} states the time ${line.envelope.time}, which is none`);
      else if (on !== undefined) {
        const moves = meaning.moves(event), from = holdsFrom([{ valid: node.from, moves: true }, { valid: stated, moves }])[1] ?? stated;
        if (moves) node.from = from;
        if (from > on) return;
      }
      record.line = { seq: line.seq, recordedAt: line.recordedAt, statedAt: line.envelope.time };
      if (sealed instanceof PayloadDamaged) { record.fault ??= damaged(id, `line ${line.seq} is damaged: ${sealed.why}`); return; }
      const key = sealed.parts[i]?.key ?? "";
      record.keys.add(key);
      if (record.fault !== null || erased.has(key)) return;
      yield* openPart(line.envelope.payloadDigest, sealed, i).pipe(
        Effect.provideService(Cipher, cipher),
        Effect.match({
          onSuccess: (change) => { node.value = contentOf([{ set: node.value ?? {}, removed: [] }, change]); },
          onFailure: (e) => { record.fault = e._tag === "KeyUnavailable" ? unavailable(`${type.id}/${id} cannot be opened: its key ${e.key} is ${e.why}, and no line of the timeline erases it`, e) : damaged(id, `line ${line.seq} is damaged: ${e.why}`); },
        }));
    });

    yield* host.show(0).pipe(Stream.runForEach(Effect.fnUntraced(function* (line) {
      if (line.outcome._tag !== "moved") return;
      for (const key of meaning.erases(line)) erased.add(key);
      if (known !== undefined && line.recordedAt > known) return;
      let sealed: Sealed | PayloadDamaged | null = null;
      for (const [i, event] of line.envelope.events.entries()) {
        const node = parseNodeId(event.node);
        if (node?.kind === type.id && (only === undefined || node.key === only)) yield* fold(line, sealed ??= readSealed(line.envelope), i, event, node.key, node.part ?? "");
      }
    })), Effect.catchTag("ChainBroken", (e: ChainBroken) => Effect.fail(new RecordUnreadable({ record_type: type.id, id: null, why: `line ${e.seq} of the timeline is damaged, and what follows it cannot be trusted` }))),
    Effect.catchTag("StoreFailed", (e) => Effect.fail(unavailable(`the timeline did not answer: ${e.op}`, e))),
    Effect.catchTag("HostStopped", (e) => Effect.fail(unavailable(`the timeline is not served: line ${e.seq} outside the host is ${e.why}`, e))));

    const out: RecordAt[] = [];
    for (const [id, { line, nodes, keys, fault }] of [...records].toSorted(([a], [b]) => (a < b ? -1 : 1))) {
      if (line === null) continue;
      if ([...keys].some((k) => erased.has(k))) { out.push({ _tag: "Erased", id, line }); continue; }
      if (fault !== null) return yield* fault;
      const entries = [...nodes].flatMap(([part, n]) => (part === "" || n.value === null ? [] : [[part, n.value] as const]));
      const value = Object.fromEntries([...Object.entries(nodes.get("")?.value ?? {}), ...entries]);
      out.push({ _tag: "Live", id, value, version: versionOf(value), line });
    }
    return out;
  });

  return { get: (type, id) => Effect.map(read(type, id), (all) => Option.fromNullishOr(all[0])), list: (type) => read(type) };
});

/** `Records` for one entry point, over the timeline this host keeps. */
export const TimelineRecords = (meaning: Meaning, at: AsOf = {}) => Layer.effect(Records, timelineRecords(meaning, at));
