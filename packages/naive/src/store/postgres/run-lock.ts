// The lock one copy of the workflow engine holds while it works on one run. The engine's own storage numbers its locks by
// their place in a list every copy shares, so a copy can only take whole shares of all runs, and a second command waits
// for the first one's. Here a lock is named by the run, so copies that work on different runs never meet.
//
// Like the engine's own, the lock belongs to one database session. It is gone the moment its copy dies, so another takes
// the run over at once, and a copy that loses its session is told that the run is no longer its own.
import { Duration, Effect, Exit, Layer, Scope, Semaphore } from "effect";
import { PersistenceError } from "effect/cluster/ClusterError";
import { RunnerStorage, makeMemory } from "effect/cluster/RunnerStorage";
import type { ShardId } from "effect/cluster/ShardId";
import { ShardingConfig } from "effect/cluster/ShardingConfig";
import * as SqlClient from "effect/sql/SqlClient";
import type { Connection } from "effect/sql/SqlConnection";

type Held = { readonly on: Connection; readonly scope: Scope.Closeable; readonly ids: Map<string, ShardId> };
const TAKE = "select pg_try_advisory_lock(hashtextextended($1, 0)) as took", DROP = "select pg_advisory_unlock(hashtextextended($1, 0))";
/** What a run's lock is called in the database. Never change it: a copy of an older version must meet the same lock. */
const nameOf = (id: ShardId): string => `job ${id.toString()}`;

/** Keeps who works on which run. Each copy knows only itself, because nobody but the holder of a run's lock works on it. */
export const runLocks = Layer.effect(RunnerStorage, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, self = yield* makeMemory, { shardLockExpiration } = yield* ShardingConfig, mine = yield* Effect.scope, turn = yield* Semaphore.make(1);
  // A copy that freezes keeps its session open. Postgres ends one that has said nothing for this long, as the engine's own storage has it do.
  const quiet = String(Math.ceil(Duration.toMillis(Duration.fromInputUnsafe(shardLockExpiration))));
  let held: Held | undefined;
  const letGo = Effect.suspend(() => { const was = held; held = undefined; return was ? Scope.close(was.scope, Exit.void) : Effect.void; });
  const session = Effect.suspend(() => held ? Effect.succeed(held) : Effect.flatMap(Scope.fork(mine), (scope) => Effect.gen(function* () {
    const on = yield* sql.reserve.pipe(Scope.provide(scope));
    // The session goes back to the others, so it leaves no lock and no setting behind.
    yield* Scope.addFinalizer(scope, Effect.ignore(on.executeRaw("select pg_advisory_unlock_all(), set_config('idle_session_timeout', '0', false)", [])));
    yield* on.executeRaw("select set_config('idle_session_timeout', $1, false)", [quiet]);
    return held = { on, scope, ids: new Map() };
  }).pipe(Effect.onError(() => Scope.close(scope, Exit.void)))));
  /**
   * Works on the session, and gives it up when it fails: its locks may be gone, so none is counted on any more. One at a
   * time, because the engine asks for locks and refreshes them side by side, and two sessions would keep each other out.
   */
  const onSession = <A, E>(work: (_h: Held) => Effect.Effect<A, E>) => session.pipe(Effect.flatMap(work), Effect.tapCause(() => letGo), turn.withPermit, PersistenceError.refail);
  return RunnerStorage.of({
    ...self,
    acquire: (_copy, ids) => onSession(Effect.fnUntraced(function* (h) {
      const took: ShardId[] = [];
      for (const id of ids) {
        const name = nameOf(id), [row] = h.ids.has(name) ? [{ took: true }] : yield* h.on.execute(TAKE, [name], undefined);
        if (row?.took === true) { h.ids.set(name, id); took.push(id); }
      }
      return took;
    })),
    // What an older session held is not among these, so the engine stops the run it no longer owns and asks for it again.
    refresh: (_copy, ids) => onSession((h) => Effect.map(h.on.executeRaw("select 1", []), () => [...ids].filter((id) => h.ids.has(nameOf(id))))),
    release: (_copy, id) => onSession((h) => h.ids.delete(nameOf(id)) ? Effect.asVoid(h.on.executeRaw(DROP, [nameOf(id)])) : Effect.void),
    releaseAll: () => turn.withPermit(letGo),
  });
}));
