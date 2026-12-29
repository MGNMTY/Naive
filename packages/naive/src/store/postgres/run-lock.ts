// The locks one copy of the workflow engine holds while it works on one run. The engine's own storage numbers its locks by
// their place in a list every copy shares, so a copy can only take whole shares of all runs, and a second command waits
// for the first one's. Here a lock is named by the run, so copies that work on different runs never meet.
//
// The session holds one more lock, for the copy's number. A copy numbers its messages by the millisecond, its own number and
// a count, so two copies with one number would write one message over the other.
//
// Like the engine's own, a lock belongs to one database session. It is gone the moment its copy dies, so another takes
// the run over at once, and a copy that loses its session is told that the run is no longer its own.
import { Context, Deferred, Duration, Effect, Exit, Layer, Scope, Semaphore } from "effect";
import { PersistenceError } from "effect/cluster/ClusterError";
import { make as machineId } from "effect/cluster/MachineId";
import type { RunnerAddress } from "effect/cluster/RunnerAddress";
import { RunnerStorage, makeMemory } from "effect/cluster/RunnerStorage";
import type { ShardId } from "effect/cluster/ShardId";
import { ShardingConfig } from "effect/cluster/ShardingConfig";
import * as SqlClient from "effect/sql/SqlClient";
import type { Connection } from "effect/sql/SqlConnection";

type Held = { readonly on: Connection; readonly scope: Scope.Closeable; readonly ids: Map<string, ShardId> };
const TAKE = "select pg_try_advisory_lock(hashtextextended($1, 0)) as took", DROP = "select pg_advisory_unlock(hashtextextended($1, 0))";
/** Takes the number it is given, or one that no copy holds. There are 1,024, picked in no order, so a number that was just let go is seldom the next one taken. Without `materialized` Postgres tries every number before it sorts them, and holds them all. */
const NUMBER = "with tries as materialized (select n from generate_series(0, 1023) n where $1::int is null or n = $1::int order by random()) select n from tries where pg_try_advisory_lock(hashtextextended('copy ' || n, 0)) limit 1";
/** Done once this copy has its number and may send its first message. */
export class Numbered extends Context.Service<Numbered, Deferred.Deferred<void>>()("naive/CopyNumbered") {}
/** What a run's lock is called in the database. Never change it: a copy of an older version must meet the same lock. */
const nameOf = (id: ShardId): string => `job ${id.toString()}`;

/** Keeps who works on which run. Each copy knows only itself, because nobody but the holder of a run's lock works on it. */
export const runLocks = Layer.effectContext(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, self = yield* makeMemory, { shardLockExpiration } = yield* ShardingConfig, whole = yield* Effect.scope, turn = yield* Semaphore.make(1), numbered = yield* Deferred.make<void>();
  // A copy that freezes keeps its session open. Postgres ends one that has said nothing for this long, as the engine's own storage has it do.
  const quiet = String(Math.ceil(Duration.toMillis(Duration.fromInputUnsafe(shardLockExpiration))));
  let held: Held | undefined, number: number | undefined, address: RunnerAddress | undefined;
  const letGo = Effect.suspend(() => { const was = held; held = undefined; return was ? Scope.close(was.scope, Exit.void) : Effect.void; });
  const session = Effect.suspend(() => held ? Effect.succeed(held) : Effect.flatMap(Scope.fork(whole), (scope) => Effect.gen(function* () {
    const on = yield* sql.reserve.pipe(Scope.provide(scope));
    // The session goes back to the others, so it leaves no lock and no setting behind.
    yield* Scope.addFinalizer(scope, Effect.ignore(on.executeRaw("select pg_advisory_unlock_all(), set_config('idle_session_timeout', '0', false)", [])));
    yield* on.executeRaw("select set_config('idle_session_timeout', $1, false)", [quiet]);
    // Its number went with the session it lost. When another copy took it since, this one asks the engine to register it again, under a new one.
    if (number !== undefined && !(yield* on.execute(NUMBER, [number], undefined)).length) {
      number = undefined;
      if (address) yield* self.unregister(address);
    }
    return held = { on, scope, ids: new Map() };
  }).pipe(Effect.onError(() => Scope.close(scope, Exit.void)))));
  /**
   * Works on the session, and gives it up when it fails: its locks may be gone, so none is counted on any more. One at a
   * time, because the engine asks for locks and refreshes them side by side, and two sessions would keep each other out.
   */
  const onSession = <A, E>(work: (_h: Held) => Effect.Effect<A, E>) => session.pipe(Effect.flatMap(work), Effect.tapCause(() => letGo), turn.withPermit, PersistenceError.refail);
  return Context.make(Numbered, numbered).pipe(Context.add(RunnerStorage, RunnerStorage.of({
    ...self,
    register: (copy, healthy) => onSession(Effect.fnUntraced(function* (h) {
      const mine: unknown = number ?? (yield* h.on.execute(NUMBER, [null], undefined))[0]?.n;
      if (typeof mine !== "number") return yield* new PersistenceError({ cause: "1,024 runs work at once, so this one waits for a place" });
      yield* self.register(copy, healthy);
      [number, address] = [mine, copy.address];
      return machineId(mine);
    })),
    // The engine asks for a run only once it has taken the number up. A copy that has none works on nothing.
    acquire: (_copy, ids) => onSession(Effect.fnUntraced(function* (h) {
      if (number === undefined) return [];
      yield* Deferred.succeed(numbered, undefined);
      const took: ShardId[] = [];
      for (const id of ids) {
        const name = nameOf(id), [row] = h.ids.has(name) ? [{ took: true }] : yield* h.on.execute(TAKE, [name], undefined);
        if (row?.took === true) { h.ids.set(name, id); took.push(id); }
      }
      return took;
    })),
    // What an older session held is not among these, so the engine stops the run it no longer owns and asks for it again.
    refresh: (_copy, ids) => onSession((h) => Effect.map(h.on.executeRaw("select 1", []), () => number === undefined ? [] : [...ids].filter((id) => h.ids.has(nameOf(id))))),
    release: (_copy, id) => onSession((h) => h.ids.delete(nameOf(id)) ? Effect.asVoid(h.on.executeRaw(DROP, [nameOf(id)])) : Effect.void),
    releaseAll: () => turn.withPermit(letGo),
  })));
}));
