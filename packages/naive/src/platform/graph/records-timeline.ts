// The records of a business read from its timeline, through the `Records` service (../../store/records.ts). Design for
// the kernel, not wired: no host of a business builds it yet (not built).
//
// A record's value is the fold of what the lines that touched its node changed. A whole type is read through every line
// from the first, a page at a time, and one record through its own lines alone. Both read what the host shows, so a
// line that is not stored outside the host yet is not read, and no reader hears of a line that a restore could take
// away. Only the read of a type meets every line, so only it finds a damaged line that is about another record.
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
  /** The node whose line erases the person a key is named for, or null when the key is the business's own. */
  readonly erasedBy: (key: string) => string | null;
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

/** A record as read, with the keys its parts are under: whose erasure takes it away. */
export interface Told { readonly record: RecordAt; readonly keys: ReadonlySet<string> }
/** A type as the timeline names it, wherever a folder would keep it. */
type Kind = Pick<KeptType, "id">;

/** The reader of the business this host keeps. */
export const timelineReader = Effect.fnUntraced(function* (meaning: Meaning, at: AsOf = {}) {
  const host = yield* TimelineHost, cipher = yield* Cipher;
  const known = at.known && DateTime.formatIso(at.known), on = at.on && DateTime.formatIso(at.on);

  const damaged = (type: Kind, id: string | null, why: string) => new RecordUnreadable({ record_type: type.id, id, why });
  const unavailable = (type: Kind, message: string, cause: KeyUnavailable | StoreFailed | HostStopped) => new RecordsUnavailable({ record_type: type.id, message, cause });
  /** What a reader of records is told when the lines cannot be read. Without an id, no record can be trusted. */
  const told = (type: Kind, id: string | null) => <A>(read: Effect.Effect<A, ChainBroken | StoreFailed | HostStopped>): Effect.Effect<A, RecordsError> => read.pipe(
    Effect.catchTag("ChainBroken", (e) => Effect.fail(damaged(type, id, `line ${e.seq} of the timeline is damaged${id === null ? ", and what follows it cannot be trusted" : ""}`))),
    Effect.catchTag("StoreFailed", (e) => Effect.fail(unavailable(type, `the timeline did not answer: ${e.op}`, e))),
    Effect.catchTag("HostStopped", (e) => Effect.fail(unavailable(type, `the timeline is not served: line ${e.seq} outside the host is ${e.why}`, e))));

  /** Folds one event of a line into the record it touched. The first fault stays: a later line cannot mend a record. */
  const foldEvent = Effect.fnUntraced(function* (type: Kind, id: string, record: Folded, line: Line, sealed: Sealed | PayloadDamaged, i: number, event: typeof EnvelopeEvent.Type, part: string) {
    const stated = on === undefined ? "" : instant(line.envelope.time);
    const node = record.nodes.get(part) ?? { value: null, from: "" };
    record.nodes.set(part, node);
    if (stated === null) record.fault ??= damaged(type, id, `line ${line.seq} states the time ${line.envelope.time}, which is none`);
    else if (on !== undefined) {
      const moves = meaning.moves(event), from = holdsFrom([{ valid: node.from, moves: true }, { valid: stated, moves }])[1] ?? stated;
      if (moves) node.from = from;
      if (from > on) return;
    }
    record.line = { seq: line.seq, recordedAt: line.recordedAt, statedAt: line.envelope.time };
    if (sealed instanceof PayloadDamaged) { record.fault ??= damaged(type, id, `line ${line.seq} is damaged: ${sealed.why}`); return; }
    record.keys.add(sealed.parts[i]?.key ?? "");
    if (record.fault !== null) return;
    yield* openPart(line.envelope.payloadDigest, sealed, i).pipe(
      Effect.provideService(Cipher, cipher),
      Effect.match({
        onSuccess: (change) => { node.value = contentOf([{ set: node.value ?? {}, removed: [] }, change]); },
        onFailure: (e) => { record.fault = e._tag === "KeyUnavailable" ? unavailable(type, `${type.id}/${id} cannot be opened: its key ${e.key} is ${e.why}, and no line of the timeline erases it`, e) : damaged(type, id, `line ${line.seq} is damaged: ${e.why}`); },
      }));
  });

  /** Folds what a line changed in the records of a type, or in the one of an id. */
  const foldLine = Effect.fnUntraced(function* (type: Kind, records: Map<string, Folded>, line: Line, only?: string) {
    if (line.outcome._tag !== "moved" || (known !== undefined && line.recordedAt > known)) return;
    let sealed: Sealed | PayloadDamaged | null = null;
    for (const [i, event] of line.envelope.events.entries()) {
      const node = parseNodeId(event.node);
      if (node?.kind !== type.id || (only !== undefined && node.key !== only)) continue;
      const record = records.get(node.key) ?? { line: null, nodes: new Map<string, Node>(), keys: new Set<string>(), fault: null };
      records.set(node.key, record);
      yield* foldEvent(type, node.key, record, line, sealed ??= readSealed(line.envelope), i, event, node.part ?? "");
    }
  });

  /** A record once its lines are folded, or null when nothing in it holds. One erased part is enough, and whatever else is wrong with the record then no longer matters. */
  const settled = (id: string, { line, nodes, keys, fault }: Folded, erased: ReadonlySet<string>): Effect.Effect<Told | null, RecordsError> => {
    if (line === null) return Effect.succeed(null);
    if ([...keys].some((k) => erased.has(k))) return Effect.succeed({ record: { _tag: "Erased", id, line }, keys });
    if (fault !== null) return Effect.fail(fault);
    const entries = [...nodes].flatMap(([part, n]) => (part === "" || n.value === null ? [] : [[part, n.value] as const]));
    const value = Object.fromEntries([...Object.entries(nodes.get("")?.value ?? {}), ...entries]);
    return Effect.succeed({ record: { _tag: "Live", id, value, version: versionOf(value), line }, keys });
  };

  /** One record as its own lines tell it, to this line or to the last one shown. Its person counts as erased whenever that was. */
  const one = Effect.fnUntraced(function* (type: Kind, id: string, through = Number.MAX_SAFE_INTEGER): Effect.fn.Return<Told | null, RecordsError> {
    const records = new Map<string, Folded>(), erased = new Set<string>();
    yield* host.showOf(`${type.id}/${id}`).pipe(Stream.takeWhile((line) => line.seq <= through), Stream.runForEach((line) => foldLine(type, records, line, id)), told(type, id));
    const record = records.get(id);
    if (record === undefined) return null;
    for (const key of record.keys) {
      const grave = meaning.erasedBy(key);
      if (grave !== null && (yield* host.showOf(grave).pipe(Stream.runFold(() => false, (found, line) => found || (line.outcome._tag === "moved" && meaning.erases(line).includes(key))), told(type, id)))) erased.add(key);
    }
    return yield* settled(id, record, erased);
  });

  /** Every record of a type, in the order of their ids. */
  const all = Effect.fnUntraced(function* (type: Kind): Effect.fn.Return<readonly RecordAt[], RecordsError> {
    const records = new Map<string, Folded>(), erased = new Set<string>();
    yield* host.show(0).pipe(Stream.runForEach((line) => {
      if (line.outcome._tag === "moved") for (const key of meaning.erases(line)) erased.add(key);
      return foldLine(type, records, line);
    }), told(type, null));
    const out: RecordAt[] = [];
    for (const [id, folded] of [...records].toSorted(([a], [b]) => (a < b ? -1 : 1))) {
      const read = yield* settled(id, folded, erased);
      if (read !== null) out.push(read.record);
    }
    return out;
  });
  return { one, all, told };
});

/** The records as they were. There is no `find` here, because a lookup answers for now only. */
export const timelineRecordsAsOf = Effect.fnUntraced(function* (meaning: Meaning, at: AsOf): Effect.fn.Return<Pick<RecordsShape, "get" | "list">, never, "kernel/TimelineHost" | "kernel/Cipher"> {
  const { one, all } = yield* timelineReader(meaning, at);
  return { get: (type, id) => Effect.map(one(type, id), (read) => Option.fromNullishOr(read?.record)), list: all };
});

/** The records now, with the lookups this host keeps beside them (lookups.ts). */
export const timelineRecords = Effect.fnUntraced(function* (meaning: Meaning, lookups: Pick<RecordsShape, "find">): Effect.fn.Return<RecordsShape, never, "kernel/TimelineHost" | "kernel/Cipher"> {
  return { ...yield* timelineRecordsAsOf(meaning, {}), find: lookups.find };
});

/** `Records` for one entry point, over the timeline this host keeps. */
export const TimelineRecords = (meaning: Meaning, lookups: Pick<RecordsShape, "find">) => Layer.effect(Records, timelineRecords(meaning, lookups));
