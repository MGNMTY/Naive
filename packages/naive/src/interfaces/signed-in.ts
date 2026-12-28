// The business a command or an assistant works on, when its records are on Postgres: the one the caller's key opens. The
// key says who is asking, a person or an assistant that speaks for one, so nothing here takes a name or a folder for it.
// Two values of the environment switch it on: NAIVE_DATABASE_URL, which stays on a server, and NAIVE_KEY.
//
// Not built: the key as a sign-in to a server of ours over HTTP. Until then this runs only beside the database.

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { CannotRun, type NaiveError } from "../core/effect/errors.ts";
import type { VentureServices } from "../core/effect/runtime.ts";
import { onPostgres, told } from "../engine/program/postgres-keeper.ts";
import { RecordsLive, type Session } from "../store/postgres/records.ts";

/** Whether this process works on Postgres. */
export const isOnPostgres = (env: Readonly<Record<string, string | undefined>> = process.env): boolean => Boolean(env["NAIVE_DATABASE_URL"]);

const database = PgClient.layerConfig(Config.all({ url: Config.Redacted("NAIVE_DATABASE_URL"), maxConnections: Config.succeed(6) }));
let open: { readonly runtime: ManagedRuntime.ManagedRuntime<Layer.Success<typeof RecordsLive> | Layer.Success<typeof database>, Layer.Error<typeof database> | Layer.Error<typeof RecordsLive>>; readonly dir: string } | undefined;
/** The connections are opened once a process, because a question that is put goes on being watched after the call that put it. The folder is empty: nothing of the business is read from it or written in it. */
const opened = () => open ??= { runtime: ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(database))), dir: mkdtempSync(join(tmpdir(), "naive-no-business-here-")) };

/** Runs work on the business one key opens. */
export const signedInWith = Effect.fnUntraced(function* <A>(key: Redacted.Redacted, work: (_dir: string, _who: Session) => Effect.Effect<A, NaiveError, VentureServices>): Effect.fn.Return<A, NaiveError, VentureServices> {
  const { runtime, dir } = opened(), held = yield* runtime.contextEffect.pipe(Effect.mapError(told));
  return yield* onPostgres(Redacted.value(key), (who) => work(dir, who)).pipe(Effect.provideContext(held), Effect.mapError(told));
});
/** Runs work on the business the caller's key opens. */
export const signedIn = Effect.fnUntraced(function* <A>(work: (_dir: string, _who: Session) => Effect.Effect<A, NaiveError, VentureServices>): Effect.fn.Return<A, NaiveError, VentureServices> {
  const key = yield* Config.Redacted("NAIVE_KEY").pipe(Effect.mapError(() => new CannotRun({ message: "say who is asking: NAIVE_KEY holds the key Naive gave you" })));
  return yield* signedInWith(key, work);
});

/** Closes the connections, for a command that ends. */
export const signOut = (): Promise<void> => open?.runtime.dispose() ?? Promise.resolve();
