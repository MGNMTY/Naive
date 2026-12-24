// One made-up business as a Durable Object: its own database, its own alarm, the real clock, and a world it reaches over
// the network. Nothing it knows is kept anywhere but in its database, so its process may be killed at any time.

import { Clock, Duration, Effect, Layer, ManagedRuntime } from "effect";
import { layer, Lost, NotDone, perform, settle } from "../../src/durable/durable.ts";
import { awake } from "../../src/durable/waking.ts";
import type { SqlStorage } from "../../src/ports/timeline-sql.ts";
import { idOf, type RunKey } from "../../src/runs/run-key.ts";
import { giveKeys, hostOf, look, outside, say, type Ask, type Business } from "../../src/scenarios/host.ts";
import { sqlStore } from "../../src/scenarios/store-sql.ts";
import { Announce, Pay, studio } from "../../src/scenarios/studio.ts";

interface State { readonly storage: SqlStorage & { readonly setAlarm: (at: number) => Promise<void>; readonly deleteAlarm: () => Promise<void> } }
interface Env {
  readonly BUSINESS: { readonly idFromName: (name: string) => unknown; readonly get: (id: unknown) => { readonly fetch: (request: Request) => Promise<Response> } };
  readonly KEYS: string; readonly WORLD: string;
  /** How far back the business's clock is set, so what it does was done days ago. Its alarm rings by the real one. */
  readonly BEHIND: string;
  /** The shortest wait while work is under way. */
  readonly SOON: string;
  /** Off, the host wakes for deadlines alone, which is what a test of the alarm is held against. */
  readonly GUARDED: string;
}

const world = (url: string) => {
  const ask = (path: string, key: RunKey) => Effect.tryPromise({ try: () => fetch(`${url}/${path}?key=${encodeURIComponent(idOf(key))}`).then((r) => r.text()), catch: () => new Lost({ why: "the line dropped" }) });
  const step = (key: RunKey, name: string) => ({
    name, undo: "stays" as const,
    run: Effect.flatMap(ask(`do/${name}`, key), (a) => (a === "no" ? Effect.fail(new NotDone({ why: "declined" })) : Effect.void)),
    happened: ask(`did/${name}`, key).pipe(Effect.map((a) => a === "yes"), Effect.catch(() => Effect.succeed(null))),
  });
  return Layer.mergeAll(layer,
    perform(Announce, Effect.fnUntraced(function* (key, take) { yield* take(step(key, "post")); yield* take(step(key, "email")); })),
    perform(Pay, Effect.fnUntraced(function* (key, take) { yield* take(step(key, "charge")); yield* take(step(key, "receipt")); })));
};
/** The real clock, set back by this much. */
const behind = (by: number): Clock.Clock => {
  const millis = () => Date.now() - by, nanos = () => BigInt(millis()) * 1_000_000n;
  return { currentTimeMillisUnsafe: millis, currentTimeMillis: Effect.sync(millis), currentTimeNanosUnsafe: nanos, currentTimeNanos: Effect.sync(nanos),
    sleep: (d) => Effect.promise((signal) => new Promise<void>((done) => { const t = setTimeout(done, Math.min(2 ** 31 - 1, Duration.toMillis(d))); signal.addEventListener("abort", () => { clearTimeout(t); }); })) } as Clock.Clock;
};

export class BusinessObject {
  readonly #run: <A>(body: Effect.Effect<A, unknown, never>) => Promise<A>;
  readonly #soon: number;
  readonly #guarded: boolean;
  constructor(state: State, env: Env) {
    const { storage } = state;
    this.#soon = Number(env.SOON); this.#guarded = env.GUARDED === "yes";
    const db: SqlStorage = { sql: storage.sql, transactionSync: (body) => storage.transactionSync(body) };
    giveKeys(JSON.parse(env.KEYS) as Record<string, string>);
    const host = Layer.unwrap(Effect.map(studio, (registry) => {
      const b: Business = { dir: "", source: "acme", registry, world: outside(), store: sqlStore("a Durable Object", () => Effect.succeed(db), (_, body) => Effect.sync(() => body(db))),
        alarm: (at) => Effect.promise(() => (at === null ? storage.deleteAlarm() : storage.setAlarm(Date.parse(at)))) };
      return hostOf(b, world(env.WORLD) as never);
    }));
    // The one place this object runs effects. Its engine lives as long as the object does.
    const runtime = ManagedRuntime.make(Layer.provideMerge(host as unknown as Layer.Layer<never>, Layer.succeed(Clock.Clock, behind(Number(env.BEHIND)))));
    this.#run = (body) => runtime.runPromise(body);
  }
  #awake<A>(body: Effect.Effect<A, unknown, unknown>): Promise<A> {
    return this.#run((this.#guarded ? awake(body, this.#soon) : Effect.tap(body, settle())) as Effect.Effect<A, unknown, never>);
  }
  alarm(): Promise<void> { return this.#awake(Effect.void); }
  async fetch(request: Request): Promise<Response> {
    if (request.method === "GET") return Response.json(await this.#run(Effect.map(look(), (l) => ({
      nodes: Object.fromEntries([...l.states].map(([id, n]) => [id, n.own.s])), runs: l.runs.map((r) => r.own.s).sort() })) as Effect.Effect<unknown, unknown, never>));
    const acts = await request.json() as readonly Ask[];
    return Response.json(await this.#awake(Effect.forEach(acts, (a) => say({ id: crypto.randomUUID(), ...a }))));
  }
}

export default { fetch: (request: Request, env: Env): Promise<Response> => env.BUSINESS.get(env.BUSINESS.idFromName("acme")).fetch(request) };
