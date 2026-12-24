// Every scenario inside a Durable Object, over its own database. One object runs one scenario, so each starts empty.

import { Cause, Effect, Exit } from "effect";
import { TestClock } from "effect/testing";
import type { SqlStorage } from "../../src/ports/timeline-sql.ts";
import { outside } from "../../src/scenarios/host.ts";
import { scenarios, studios } from "../../src/scenarios/scenarios.ts";
import { sqlStore } from "../../src/scenarios/store-sql.ts";

/** What this uses of a Durable Object's state. */
interface State { readonly storage: SqlStorage }
interface Env { readonly SCENARIO: { readonly idFromName: (name: string) => unknown; readonly get: (id: unknown) => { readonly fetch: (request: Request) => Promise<Response> } } }

/** A second business in the same database, under tables of its own. A real one has an object of its own. */
const apart = ({ sql, transactionSync }: SqlStorage, name: string): SqlStorage =>
  ({ sql: { exec: (query, ...bindings) => sql.exec(query.replace(/\b(line|seal|saved)\b/gu, `$1_${name}`), ...bindings) }, transactionSync });

export class Scenario {
  readonly #storage: SqlStorage;
  constructor(state: State) {
    const { storage } = state;
    this.#storage = { sql: storage.sql, transactionSync: (body) => storage.transactionSync(body) };
  }
  async fetch(request: Request): Promise<Response> {
    const both = await Effect.runPromise(studios), [registry] = both, SCENARIOS = scenarios(both), at = new URL(request.url).searchParams.get("at");
    if (at === null) return Response.json(SCENARIOS.map((s) => ({ name: `${s.aspect}: ${s.it}`, open: s.open ?? null })));
    const s = SCENARIOS[Number(at)]!, w = outside(), of = (dir: string) => apart(this.#storage, dir.slice("/tmp/".length));
    const store = sqlStore("a Durable Object", (dir) => Effect.succeed(of(dir)), (dir, body) => Effect.sync(() => body(of(dir))));
    // The engine has files under /tmp alone, and they go with the request. One scenario writes pages there.
    const b = { dir: "/tmp/one", source: "acme", registry, world: w, store }, other = { dir: "/tmp/two", source: "other", registry, world: outside(), store };
    const done = await Effect.runPromiseExit(s.run({ b, w, other }).pipe(Effect.provide(TestClock.layer())) as ReturnType<typeof s.run>);
    return Response.json({ why: Exit.isFailure(done) ? Cause.pretty(done.cause) : null });
  }
}

export default {
  fetch: (request: Request, env: Env): Promise<Response> => env.SCENARIO.get(env.SCENARIO.idFromName(new URL(request.url).searchParams.get("at") ?? "list")).fetch(request),
};
