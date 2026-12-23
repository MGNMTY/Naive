// A host that ships its timeline: the one way in and out of a hosted executable model's lines. A line is safe once it is
// also stored outside the host, so nobody hears of a line before that, and a host that wakes takes back every line it had
// shipped before it serves. The steps carry the names of their actions in the TLA+ model store-box: Send, Ship, Receipt, Show and Wake.

import { Context, Data, Effect, Layer, Option, Semaphore, Stream } from "effect";
import { markOf } from "./large-files.ts";
import { Outside, within } from "./outside.ts";
import { SqlStore } from "./sql.ts";
import { letGo, lineAt, linesAfter, linesOf, nextToShip, notNamedYet, noteShipped, shippedThrough, takeBack } from "./timeline-sql.ts";
import { brokenAt, type ChainBroken, type DraftAnswered, type FileMissing, HeadMoved, type IdReused, type Judged, type Line, mayLeave, type OverLimit, StoreFailed, type SubjectMoved, Timeline } from "./timeline.ts";

/** The name of a line outside. Fixed width, so names sort as sequences do. */
export const lineName = (seq: number): string => `lines/${String(seq).padStart(12, "0")}`;

/** The act was not taken, or its answer rests on a line nobody may hear of yet. Lines wait to be shipped; the same act may be sent again. */
export class NotShipped extends Data.TaggedError("NotShipped")<{ readonly unshipped: number }> {}
/** The host serves nothing and a person must look. At this sequence the storage outside holds `another` line than the
 *  host does, has it `missing`, or holds what is no line or does not follow the one before (`broken`). */
export class HostStopped extends Data.TaggedError("HostStopped")<{ readonly seq: number; readonly why: "another" | "missing" | "broken" }> {}

/** What a sender is told: its line, which is final, or that the act is kept and not confirmed yet, and to send it again. */
export type Receipt = { readonly _tag: "Told"; readonly line: Line } | { readonly _tag: "Kept" };

export interface HostSettings {
  /** Lines that may wait to be shipped before the host takes no new act. */
  readonly unshipped: number;
  /** How long storage outside has to answer one call, and one sender waits for shipping. */
  readonly answerMillis: number;
  /** Has the host's `ship` called soon, though this process ends now: a Durable Object sets its alarm. */
  readonly later: Effect.Effect<void, StoreFailed>;
}
export const SETTINGS = { unshipped: 100, answerMillis: 10_000 };

export interface TimelineHostShape {
  /** Appends the act, ships it and answers its receipt. The same act again gets the same line, and waits for shipping too.
   *  An act that names a file no line named before is not kept while storage outside does not answer. */
  readonly send: (judged: Judged, expected: number) => Effect.Effect<Receipt, NotShipped | HostStopped | HeadMoved | SubjectMoved | IdReused | DraftAnswered | FileMissing | OverLimit | ChainBroken | StoreFailed>;
  /** Ships every line that waits, in order. A failure leaves the rest waiting and has it called again. */
  readonly ship: Effect.Effect<void, HostStopped | ChainBroken | StoreFailed>;
  /** The shipped lines after a sequence: all that a reader outside may see. */
  readonly show: (after: number) => Stream.Stream<Line, HostStopped | ChainBroken | StoreFailed>;
  /** The shipped lines that moved a node or a part of it, without reading any other. */
  readonly showOf: (node: string) => Stream.Stream<Line, HostStopped | ChainBroken | StoreFailed>;
  /** The last shipped line, the limit of every read that leaves the host. */
  readonly shipped: Effect.Effect<number, HostStopped | StoreFailed>;
}
export const TimelineHost = Context.Service<"kernel/TimelineHost", TimelineHostShape>("kernel/TimelineHost");

/** The most lines a waking host holds at once, and the calls it has open. */
const PAGE = 16, OPEN = 6;

/** A host over its own timeline and the storage outside. Building it is waking: a host that could not take back its shipped
 *  lines is never built, so there is nothing to ask. */
export const shippingHost = (settings: HostSettings) => Layer.effect(TimelineHost, Effect.gen(function* () {
  const store = yield* SqlStore, timeline = yield* Timeline, storage = yield* Outside;
  const here = Effect.provideService(SqlStore, store);
  const inTime = within(settings.answerMillis);
  const outside: typeof storage = {
    putIfAbsent: (name, text) => inTime("outside put", storage.putIfAbsent(name, text)),
    get: (name) => inTime("outside get", storage.get(name)),
    list: (folder, after) => inTime("outside list", storage.list(folder, after)),
  };

  /** Checks every line outside from the last one known to be shipped, and takes back those the host lacks. */
  const wake = Effect.gen(function* () {
    const known = yield* shippedThrough;
    let next = Math.max(known, 1), before: string | null | undefined = known === 0 ? null : undefined;
    const names = Stream.paginate(next === 1 ? "" : lineName(next - 1), (after) => outside.list("lines", after).pipe(
      Effect.map((page) => [page, Option.fromNullishOr(page.at(-1))] as const)));
    yield* names.pipe(Stream.rechunk(PAGE), Stream.runForEachArray(Effect.fnUntraced(function* (page) {
      const first = next;
      for (const [i, name] of page.entries()) if (name !== lineName(first + i)) return yield* new HostStopped({ seq: first + i, why: "missing" });
      const lines = yield* Effect.forEach(page, Effect.fnUntraced(function* (name, i) {
        const text = yield* outside.get(name);
        return lineAt(first + i, text) ?? (yield* new HostStopped({ seq: first + i, why: text === null ? "missing" : "broken" }));
      }), { concurrency: OPEN });
      // The first line checked is one the host already holds, or the first of all, so what comes before it is known.
      const broken = brokenAt(lines, before === undefined ? lines[0]?.prev ?? null : before);
      if (broken !== null) return yield* new HostStopped({ seq: broken, why: "broken" });
      const other = yield* takeBack(lines);
      if (other !== null) return yield* new HostStopped({ seq: other, why: "another" });
      next += lines.length;
      before = lines.at(-1)?.hash;
    })));
    if (next <= known) return yield* new HostStopped({ seq: next, why: "missing" });
    if ((yield* timeline.head).seq >= next) yield* settings.later;
  }).pipe(here);
  yield* wake;

  let stopped: HostStopped | null = null;
  const serving = Effect.suspend(() => (stopped ? Effect.fail(stopped) : Effect.void));
  const shipped = Effect.andThen(serving, shippedThrough).pipe(here);
  const oneAtATime = Semaphore.makeUnsafe(1);

  /** Ships the next line, and says whether there was one. */
  const shipNext = Effect.gen(function* () {
    yield* serving;
    const line = yield* nextToShip;
    if (line === null) return false;
    const name = lineName(line.seq);
    if (!(yield* outside.putIfAbsent(name, JSON.stringify(line)))) {
      // The name is taken: by this line, when an earlier answer was lost, or by a line of another history.
      const text = yield* outside.get(name);
      if (text === null) return yield* new StoreFailed({ op: "outside put", cause: `${name} is taken and holds nothing` });
      const there = lineAt(line.seq, text);
      if (there === null || there.hash !== line.hash || brokenAt([there], line.prev) !== null) return yield* (stopped = new HostStopped({ seq: line.seq, why: "another" }));
    }
    yield* noteShipped(line.seq);
    return true;
  }).pipe(oneAtATime.withPermit, here);
  const shipUntil = Effect.fnUntraced(function* (seq: number) {
    while (!mayLeave(seq, yield* shipped)) if (!(yield* shipNext)) return;
  });

  /** A host put back to an earlier day may hold a note of a file that was removed since. It drops the note, and the append then
   *  refuses the name. A file that a line names was never removed, so nothing is asked about it. */
  const dropRemoved = Effect.fnUntraced(function* (names: readonly string[]) {
    for (const name of yield* notNamedYet(names)) if ((yield* outside.get(markOf(name))) !== null) yield* letGo(name, Number.MAX_SAFE_INTEGER);
  }, here);

  const send: TimelineHostShape["send"] = Effect.fnUntraced(function* (judged, expected) {
    yield* dropRemoved(judged.envelope.files ?? []);
    const unshipped = expected - (yield* shipped);
    // Asked for before the line lands: a stop in between costs one needless call, and never leaves a line nobody ships.
    yield* settings.later;
    const full = unshipped >= settings.unshipped;
    // At the limit the act is appended after a line that cannot be, so one already on the timeline is still answered and a new one is not written.
    const line = yield* timeline.append(judged, full ? -1 : expected).pipe(
      Effect.catchTag("HeadMoved", (e) => Effect.fail(!full ? e : e.last === expected ? new NotShipped({ unshipped }) : new HeadMoved({ expected, last: e.last }))),
      // These refusals tell the signer about a line, so they wait for it to be shipped as a receipt does.
      Effect.catchTag(["SubjectMoved", "IdReused", "DraftAnswered"], (e) => timeline.head.pipe(Effect.flatMap((head) => confirmed(head.seq)), Effect.flatMap((waits) => Effect.fail(waits > 0 ? new NotShipped({ unshipped: waits }) : e)))),
    );
    return (yield* confirmed(line.seq)) > 0 ? { _tag: "Kept" } : { _tag: "Told", line };
  });
  /** Ships through this line if storage outside answers in time, and says how many lines up to it still wait. */
  const confirmed = Effect.fnUntraced(function* (seq: number) {
    yield* shipUntil(seq).pipe(Effect.timeoutOrElse({ duration: settings.answerMillis, orElse: () => Effect.void }), Effect.catchTag("StoreFailed", () => Effect.void));
    return Math.max(0, seq - (yield* shipped));
  });

  const shippedOnly = (lines: ReturnType<typeof linesAfter>) =>
    Stream.unwrap(shipped.pipe(Effect.map((through) => lines.pipe(Stream.takeWhile((l) => mayLeave(l.seq, through)))))).pipe(Stream.provideService(SqlStore, store));

  return {
    send, shipped,
    ship: Effect.gen(function* () {
      const { seq } = yield* timeline.head;
      if (mayLeave(seq, yield* shipped)) return;
      yield* settings.later;
      while (yield* shipNext);
    }),
    show: (after) => shippedOnly(linesAfter(after)),
    showOf: (node) => shippedOnly(linesOf(node)),
  };
}));
