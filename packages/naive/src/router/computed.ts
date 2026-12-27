// Works out a record that is kept nowhere (EE-639), for the router's read.
//
//   registerComputed(computedStore)   what each door does once at startup, so its reads can work these records out
//   computedStore(type, ask)          a store that holds one record type and works each record out when it is asked for
//
// It is a store with a list and a read and no write, so the router asks it what it asks any other source, and the same
// rules hold after it: who may read, who may know, what the public sees and what a list shows. It reads the records it
// follows from through the store it is given, so a read as of a past time follows from what those records said then.
import { Effect } from "effect";
import { IoError, Refused, type NaiveError } from "../core/effect/errors.ts";
import type { VentureServices } from "../core/effect/runtime.ts";
import { summaryOf, DAY_FILE } from "../engine/activity.ts";
import { MAPS, businessIn, graphFrom } from "../functions/strategy/1.2-develop-business-strategy/idea-graph.ts";
import { impactOf, mergedDecisions } from "../engine/impact.ts";
import { localDate, zoneOf } from "../platform/clock.ts";
import type { ComputedOnRead } from "../records/computed-on-read.ts";
import type { Activity, Venture } from "../records/types/records.d.ts";
import type { Ask, ReadStore } from "./router.ts";

type Work<A> = Effect.Effect<A, NaiveError, VentureServices>;
/** One record type's computation: the addresses that hold a record now, and the record at one address, or null. */
type Computation = { readonly list: (_ask: Ask) => Work<readonly string[]>; readonly read: (_ask: Ask, _path: string) => Work<unknown> };

/** Every record the business keeps, as of the time asked about. */
const pathsOf = (ask: Ask): Work<readonly string[]> => Effect.tryPromise({
  try: () => ask.records.list().then((l) => l.map((x) => x.path)),
  catch: (cause) => new IoError({ op: "list", path: ask.dir, cause }),
});
const textAt = (ask: Ask, path: string): Work<string | null> => Effect.tryPromise({
  try: () => ask.records.read(path).then((x) => x?.content ?? null),
  catch: (cause) => new IoError({ op: "read", path, cause }),
});
const jsonAt = <T>(ask: Ask, path: string): Work<T | null> => textAt(ask, path).pipe(Effect.map((t) => t === null ? null : JSON.parse(t) as T));

/** A type with one record, at one address. */
const one = (address: string, work: (_ask: Ask) => Work<unknown>): Computation => ({
  list: (ask) => work(ask).pipe(Effect.map((v) => v === null ? [] : [address])),
  read: (ask, path) => path === address ? work(ask) : Effect.succeed(null),
});

const activitySummary = Effect.fnUntraced(function* (ask: Ask): Effect.fn.Return<unknown, NaiveError, VentureServices> {
  const files = (yield* pathsOf(ask)).filter((p) => DAY_FILE.test(p)).sort();
  const days = (yield* Effect.forEach(files, (f) => jsonAt<Activity>(ask, f))).filter((d) => d !== null);
  const venture = yield* jsonAt<Venture>(ask, "venture.json");
  const zone = zoneOf(ask.dir);
  return summaryOf(venture?.id ?? days[0]?.venture ?? "", zone, days, localDate(ask.at, zone));
});

/** The graph of the idea map as of the time asked about, from the first place that keeps one. */
const ideaGraph = Effect.fnUntraced(function* (ask: Ask): Effect.fn.Return<unknown, NaiveError, VentureServices> {
  for (const source of MAPS) {
    const map = yield* textAt(ask, source);
    if (map !== null) return yield* graphFrom(map, { ...businessIn(yield* jsonAt<Venture>(ask, "venture.json")), source });
  }
  return null;
});

/** decisions/<id>.impact.json, the address of one decision's map. */
const MAP = /^decisions\/([a-z0-9][a-z0-9-]*)\.impact\.json$/;
/** A map follows from the marks and the where-used list, which keep no past, so a read of a past one is refused and not guessed. */
const live = <A>(ask: Ask, work: () => A): Work<A> => ask.past
  ? Effect.fail(new Refused({ rule: "computed-on-read", message: `the impact of a decision is worked out from marks that keep no past, so it cannot be read as of ${ask.at.toISOString()}`, hint: "read it with no reads_as_of" }))
  : Effect.sync(work);

/** The competitive field as the signals observed by then tell it. The signal engine is loaded only when it is asked for. */
const landscape = Effect.fnUntraced(function* (ask: Ask): Effect.fn.Return<unknown, NaiveError, VentureServices> {
  const { renderedAt } = yield* Effect.promise(() => import("./orchestration/signals.ts"));
  return yield* renderedAt(ask.dir, "competition/landscape", ask.at, ask.past);
});

const COMPUTATIONS: Readonly<Record<ComputedOnRead, Computation>> = {
  "activity-summary": one("operations/activity/_summary.json", activitySummary),
  "competitive-landscape": one("competition/landscape.json", landscape),
  "decision-impact": {
    list: (ask) => live(ask, () => mergedDecisions(ask.dir).map((id) => `decisions/${id}.impact.json`)),
    read: (ask, path) => live(ask, () => { const id = MAP.exec(path)?.[1]; return id ? impactOf(ask.dir, id) : null; }),
  },
  "idea-graph": one("ideas/graph.json", ideaGraph),
};

/** A store that holds one computed record type: each read works the record out, and it has no write. */
export const computedStore = (type: ComputedOnRead, ask: Ask): ReadStore => ({
  list: () => ask.run(COMPUTATIONS[type].list(ask).pipe(Effect.map((paths) => paths.map((path) => ({ path }))))),
  read: (path) => ask.run(COMPUTATIONS[type].read(ask, path).pipe(Effect.map((v) => v === null || v === undefined ? null : { path, content: JSON.stringify(v) }))),
});
