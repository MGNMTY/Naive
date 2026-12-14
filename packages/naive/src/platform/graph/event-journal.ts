// The timeline event journal (fold design section 3): effect's `EventJournal` with its entries on the one timeline.
// `effect/eventlog` stays the API (event groups, handlers, clients), and this Layer is its journal. Every entry is
// one line of the `sources` journal, `.naive/sources.jsonl`, appended through `appendLine`, so a raw-source event
// takes its number from the one counter under the one lock, like every provenance line projected from it.
//
// The order is the event first. `write` appends the line, and only then runs the handler that folds the event into
// its record. effect's own journals run the handler first and commit after it; TLC found that a crash between the
// two leaves a record holding a fact with no event, and that reading the fact again folds it twice
// (`SourceProjectionHandlerFirst.cfg` of the fold design's models). Here a crash leaves the event logged and the
// record behind, and the next write of the same fact folds it.
//
// The key of a line is its event and its primary key, the source's own id for the fact. A fact already on the
// journal appends nothing: the handler runs with the entry as it was logged, the same id included, so a handler
// that folds by entry id converges however often the source is read. That is the projection after a crash.
//
// Not built: syncing the journal with a remote (`writeFromRemote`, the remote cursors), which `naive sync` does
// for the run log and not for this journal, so those methods fail. `destroy` fails too, because the timeline is
// append-only and chained.

import { createHash } from "node:crypto";
import { Effect, Layer, PubSub, Semaphore } from "effect";
import { EventJournal } from "effect/eventlog";
import { IoError, ParseError, Refused } from "../../core/effect/errors.ts";
import { VentureFs } from "../../core/effect/fs.ts";
import { appendLine, type ChainBroken, journalFile } from "./timeline.ts";

type Entry = EventJournal.Entry;
type Service = EventJournal.EventJournal["Service"];

/** What a `sources` line holds beside the timeline's own fields (`at`, `seq`, `timeline_key`, `prev`, `hash`). */
export interface SourceLine {
  readonly event: string;
  readonly primary_key: string;
  /** The entry id, effect's UUID v7 bytes as hex. */
  readonly entry_id: string;
  /** The payload as its event's codec encoded it, in base64. */
  readonly payload: string;
}

/** The key a source event is logged under: one line per event and primary key. */
export const sourceKey = (event: string, primaryKey: string): string =>
  createHash("sha256").update(JSON.stringify([event, primaryKey])).digest("hex");

const hex = (bytes: Uint8Array): string => Buffer.from(bytes).toString("hex");

/** The line an entry is logged as. */
export const sourceLine = (entry: Entry): SourceLine => ({
  event: entry.event, primary_key: entry.primaryKey, entry_id: hex(entry.id), payload: Buffer.from(entry.payload).toString("base64"),
});

/** The entry a logged line is, or why it is not one. */
export function entryOf(line: unknown): { ok: true; value: Entry } | { ok: false; why: string } {
  if (typeof line !== "object" || line === null) return { ok: false, why: "a source line is an object" };
  const l = line as Record<string, unknown>;
  if (typeof l.event !== "string" || typeof l.primary_key !== "string" || typeof l.entry_id !== "string" || typeof l.payload !== "string") {
    return { ok: false, why: "a source line names its event, primary key, entry id and payload" };
  }
  if (!/^[0-9a-f]{32}$/.test(l.entry_id)) return { ok: false, why: `${l.entry_id} is not an entry id` };
  const id = new Uint8Array(Buffer.from(l.entry_id, "hex")) as EventJournal.EntryId;
  return { ok: true, value: new EventJournal.Entry({ id, event: l.event, primaryKey: l.primary_key, payload: new Uint8Array(Buffer.from(l.payload, "base64")) }) };
}

const journalError = (method: string) => (cause: unknown) => new EventJournal.EventJournalError({ method, cause });
const notBuilt = (method: string) => Effect.fail(new EventJournal.EventJournalError({
  method, cause: new Refused({ rule: "event-journal", message: `${method} is not built: the sources journal does not sync with a remote` }),
}));

/** The service over one venture's timeline. `fs` is the venture's file system, captured when the Layer is built. */
export const makeTimelineEventJournal = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<Service, never, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const changes = yield* PubSub.unbounded<Entry>();
  const locks = new Map<string, Semaphore.Semaphore>();
  const onFs = <A, E>(effect: Effect.Effect<A, E, "naive/VentureFs">) => Effect.provideService(effect, VentureFs, fs);

  const readEntries = Effect.fnUntraced(function* (): Effect.fn.Return<Entry[], IoError | ParseError, "naive/VentureFs"> {
    const path = journalFile(dir, "sources");
    if (!path || !(yield* fs.exists(path))) return [];
    const text = yield* fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed("")));
    const out: Entry[] = [];
    for (const [i, raw] of text.split("\n").entries()) {
      if (!raw.trim()) continue;
      const parsed = yield* Effect.try({ try: () => JSON.parse(raw) as unknown, catch: (cause) => new ParseError({ path, cause }) });
      const entry = entryOf(parsed);
      if (entry.ok === false) return yield* new ParseError({ path, cause: `line ${i + 1}: ${entry.why}` });
      out.push(entry.value);
    }
    return out;
  });

    // The event first: the line is on the timeline before anything runs. A fact already logged returns that entry.
  const append = Effect.fnUntraced(function* (input: { readonly event: string; readonly primaryKey: string; readonly payload: Uint8Array }): Effect.fn.Return<Entry, IoError | ParseError | ChainBroken | Refused> {
    const fresh = new EventJournal.Entry({ id: EventJournal.makeEntryIdUnsafe(), event: input.event, primaryKey: input.primaryKey, payload: input.payload });
    const appended = yield* onFs(appendLine(dir, "sources", { ...sourceLine(fresh) }, [], sourceKey(input.event, input.primaryKey)));
    const entry = entryOf(appended.line);
    if (entry.ok === false) return yield* new ParseError({ path: journalFile(dir, "sources") ?? "sources", cause: entry.why });
    if (hex(entry.value.id) === hex(fresh.id)) yield* PubSub.publish(changes, entry.value);
    return entry.value;
  });
  const logged = (method: string, input: { readonly event: string; readonly primaryKey: string; readonly payload: Uint8Array }) =>
    append(input).pipe(Effect.mapError(journalError(method)));

  const writeMany: Service["writeMany"] = ({ entries, effect }) =>
    Effect.flatMap(Effect.forEach(entries, (input) => logged("writeMany", input)), effect);

  return EventJournal.EventJournal.of({
    entries: onFs(readEntries()).pipe(Effect.mapError(journalError("entries"))),
    entriesById: (ids) => onFs(readEntries()).pipe(
      Effect.map((all) => {
        const byId = new Map(all.map((e) => [hex(e.id), e]));
        return ids.map((id) => byId.get(hex(id)));
      }),
      Effect.mapError(journalError("entriesById")),
    ),
    write: ({ effect, ...input }) => Effect.flatMap(logged("write", input), effect),
    writeMany,
    writeFromRemote: () => notBuilt("writeFromRemote"),
    withRemoteUncommited: () => notBuilt("withRemoteUncommited"),
    writeRemoteAcks: () => notBuilt("writeRemoteAcks"),
    nextRemoteSequence: () => notBuilt("nextRemoteSequence"),
    changes: PubSub.subscribe(changes),
    destroy: Effect.fail(new EventJournal.EventJournalError({
      method: "destroy", cause: new Refused({ rule: "append-only", message: "the timeline is append-only and chained, so the sources journal is never destroyed" }),
    })),
    withLock: (storeId) => {
      let semaphore = locks.get(storeId);
      if (!semaphore) {
        semaphore = Semaphore.makeUnsafe(1);
        locks.set(storeId, semaphore);
      }
      return semaphore.withPermit;
    },
  });
});

/** effect's `EventJournal` for one venture, over its timeline. Provide it under `EventLog.layer`. */
export const layerTimelineEventJournal = (dir: string): Layer.Layer<EventJournal.EventJournal, never, "naive/VentureFs"> =>
  Layer.effect(EventJournal.EventJournal, makeTimelineEventJournal(dir));
