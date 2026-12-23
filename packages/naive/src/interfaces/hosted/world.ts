// What one box holds now, as the door judges by it: every line its host has, those that still wait to be shipped too. A
// reader outside gets the shipped lines only, through `Records`, so nothing read here is ever answered as it is.
import { Effect, Stream } from "effect";
import { SqlStore } from "../../../../kernel/src/ports/sql.ts";
import { TimelineHost } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { linesAfter, linesOf, nodesOf } from "../../../../kernel/src/ports/timeline-sql.ts";
import { type ChainBroken, type StoreFailed, Timeline } from "../../../../kernel/src/ports/timeline.ts";
import { type Meaning, timelineReader } from "../../platform/graph/records-timeline.ts";
import type { SigningKey } from "../../records/types/signing-key.record.ts";
import type { KeptType, RecordsError } from "../../store/records.ts";
import type { BoxKind } from "./boxes.ts";

type Value = Readonly<Record<string, unknown>>;
export interface World {
  /** The last line, which an act judged here is appended after. */
  readonly head: number;
  /** Null while nobody has founded this box. */
  readonly kind: BoxKind | null;
  readonly record: (type: KeptType, id: string) => Effect.Effect<Value | null, RecordsError>;
  readonly keys: readonly SigningKey[];
  /** Everyone who is in it. Today each of them is a founder. */
  readonly people: readonly string[];
}
/** The world of a box nobody founded. */
export const NOBODY: World = { head: 0, kind: null, record: () => Effect.succeed(null), keys: [], people: [] };

/** What the lines of a box mean. No act erases a person yet (not built), so no line does. */
export const MEANING: Meaning = { erases: () => [], erasedBy: () => null, moves: (event) => event.event !== "amend" };

/** How many people or keys of one box are listed at a time. */
const PAGE = 1000;

/** One record as every line of the host makes it now, those that still wait to be shipped too. */
export const recordNow = Effect.gen(function* () {
  const store = yield* SqlStore;
  const everyLine: typeof TimelineHost.Service = {
    ...yield* TimelineHost,
    show: (after) => Stream.provideService(linesAfter(after), SqlStore, store), showOf: (node) => Stream.provideService(linesOf(node), SqlStore, store),
  };
  const { one } = yield* timelineReader(MEANING).pipe(Effect.provideService(TimelineHost, everyLine));
  return (type: KeptType, id: string): Effect.Effect<Value | null, RecordsError> => Effect.map(one(type, id), (told) => (told?.record._tag === "Live" ? told.record.value : null));
});

/** How one box's world is read, as often as it is asked. */
export const boxWorld = Effect.fnUntraced(function* (kinds: readonly BoxKind[]): Effect.fn.Return<Effect.Effect<World, RecordsError | ChainBroken | StoreFailed>, never, "kernel/TimelineHost" | "kernel/Cipher" | "kernel/SqlStore" | "kernel/Timeline"> {
  const store = yield* SqlStore, timeline = yield* Timeline, here = Effect.provideService(SqlStore, store);
  const record = yield* recordNow;
  const every = Effect.fnUntraced(function* (type: KeptType) {
    const nodes: string[] = [];
    for (let page: readonly string[] | null = null; page === null || page.length === PAGE;) nodes.push(...(page = yield* here(nodesOf(type.id, nodes.at(-1) ?? "", PAGE))));
    return (yield* Effect.forEach(nodes, (node) => record(type, node.slice(type.id.length + 1)), { concurrency: 8 })).filter((v) => v !== null);
  });
  return Effect.gen(function* () {
    // The head first: a line that lands after it makes the append fail and the act be judged again.
    const { seq } = yield* timeline.head;
    for (const kind of kinds) {
      if ((yield* here(nodesOf(kind.root.type.id, "", 1))).length === 0) continue;
      // Every key was checked against its schema by the door that let it in.
      const keys = (yield* every({ id: "signing-key", paths: [] })) as unknown as readonly SigningKey[];
      return { head: seq, kind, record, keys, people: (yield* every(kind.member)).map((p) => String(p["id"])) };
    }
    return { ...NOBODY, head: seq };
  });
});
