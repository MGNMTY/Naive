// One process of the checks in runs-on-the-runtime.ts: an application lives its day, or is only looked at.
//   node one-day.ts <the application's file> <its day's file> <folder> <where to write what was seen> [<the clock it is looked at by>]

import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { Cause, Clock, Effect, Exit, Scope } from "effect";
import { TestClock } from "effect/testing";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import type { Reader } from "../client/index.ts";
import { CannotRun } from "../ports/errors.ts";
import { nodeFs } from "../ports/fs.ts";
import { folder } from "./hosts.ts";
import type { Day, Lived } from "./runs-on-the-runtime.ts";
import { start, type Running } from "./start.ts";

type AnyDay = Day<never>;
/** Real time, because the day's own clock stands still. */
const wait = (ms: number) => Effect.promise(() => new Promise<void>((r) => { setTimeout(r, ms); }));
const TURN = 5, STILL = 20, MOST = 2_000;
/** Until no line has landed for a while, so the work the day began has ended. */
const quiet = Effect.fnUntraced(function* (m: Running) {
  let same = 0;
  for (let turns = 0, was = -1; same < STILL && turns < MOST; turns++) { yield* wait(TURN); const { seq } = yield* m.look(); same = seq === was ? same + 1 : 0; was = seq; }
  if (same < STILL) return yield* new CannotRun({ message: `its work had not ended after ${(MOST * TURN) / 1000} seconds: lines still land` });
});
/** Every file under a folder, by its path. */
const files = Effect.fnUntraced(function* (dir: string) {
  const all: [string, string][] = [];
  for (const path of yield* nodeFs.listTree(dir)) if (!(yield* nodeFs.isDirectory(join(dir, path)))) all.push([path, yield* nodeFs.readText(join(dir, path))]);
  return Object.fromEntries(all);
});
const plain = (x: unknown): unknown => JSON.parse(JSON.stringify(x ?? null)) as unknown;
/** What the application shows by its own functions. */
const ownWay = (day: AnyDay, m: Running) => Effect.map(day.shows?.(m) ?? Effect.void, plain);

/** Everything the application shows anybody: each reader's nodes and drafts, each page as it is kept, and what it shows its own way. */
const shown = Effect.fnUntraced(function* (day: AnyDay, m: Running, dir: string) {
  const all: Record<string, unknown> = {}, readers: readonly (Reader | null)[] = [null, ...day.signers.map(({ actor, as }) => ({ actor, as }))];
  for (const r of readers) {
    const view = yield* m.look(r), who = r ? r.actor : "anybody";
    for (const n of m.kinds.flatMap(view.nodes)) all[`${n.id}, for ${who},`] = plain(n);
    all[`what waits, for ${who},`] = plain(view.waiting);
  }
  for (const p of day.app.pages ?? []) {
    const want = p.show(yield* m.look(p.reader)), at = join(dir, "pages", p.name);
    let kept = yield* files(at);
    for (let turns = 0; turns < MOST && !isDeepStrictEqual(kept, want); turns++) { yield* wait(TURN); kept = yield* files(at); }
    all[`the page ${p.name}`] = kept;
  }
  all["what it shows its own way"] = yield* ownWay(day, m).pipe(Effect.catchCause((cause) => Effect.fail(new CannotRun({ message: `what it shows its own way could not be read: ${Cause.pretty(cause)}`, cause }))));
  return all;
});

const main = Effect.fnUntraced(function* (appAt: string, dayAt: string, home: string, out: string, clock: string) {
  const load = (at: string) => Effect.tryPromise({ try: () => import(at) as Promise<Record<string, unknown>>, catch: (cause) => new CannotRun({ message: `${at} does not load: ${String(cause)}`, cause }) });
  const day = (yield* load(dayAt))["default"] as AnyDay, dir = join(home, "model"), keys = join(home, "keys");
  if (!Object.values(yield* load(appAt)).includes(day.app)) return yield* new CannotRun({ message: `${dayAt} lives the day of an application that ${appAt} does not export` });
  yield* TestClock.setTime(clock ? Number(clock) : Date.parse(day.from ?? "2026-01-01T00:00:00.000Z"));
  // Its engine forgets, so the lines have to say all there is about the work.
  const scope = yield* Scope.make(), m = yield* start(day.app, folder({ source: "one-day", dir, keys, signers: day.signers, services: day.services, engine: layerMemory })).pipe(Scope.provide(scope));
  if (!clock) yield* day.live(m);
  yield* quiet(m);
  const all = yield* shown(day, m, dir), at = yield* Clock.currentTimeMillis, moved: string[] = [];
  yield* Scope.close(scope, Exit.void);
  if (!clock) {
    const now = Effect.gen(function* () { return { ...(yield* files(home)), "what it shows its own way": yield* ownWay(day, m).pipe(Effect.catchCause(() => Effect.succeed("it shows nothing"))) } as Record<string, unknown>; });
    const before = yield* now;
    yield* Effect.exit(Effect.raceFirst(day.live(m), wait(1_000)));
    yield* wait(100);
    const after = yield* now;
    for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) if (!isDeepStrictEqual(before[name], after[name])) moved.push(`with the runtime off, ${name} ${name.startsWith("keys/") ? "changed" : `went from ${JSON.stringify(before[name])} to ${JSON.stringify(after[name])}`}`);
  }
  yield* nodeFs.writeText(out, JSON.stringify({ shown: all, clock: at, moved } satisfies Lived));
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const [app = "", day = "", home = "", out = "", clock = ""] = process.argv.slice(2);
  const exit = await Effect.runPromiseExit(Effect.scoped(main(app, day, home, out, clock)).pipe(Effect.provide(TestClock.layer())));
  if (Exit.isFailure(exit)) console.error(String(exit.cause));
  // What the application left running does not keep this process.
  process.exit(Exit.isSuccess(exit) ? 0 : 1);
}
