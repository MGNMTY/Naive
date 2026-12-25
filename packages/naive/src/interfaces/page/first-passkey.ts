#!/usr/bin/env node
// Gives a person the link that adds their first passkey to Naive's page. It works once, for 15 minutes, and only for a person who has none.
//
//   NAIVE_DATABASE_URL=<postgres url of naive_app> NAIVE_KEY=<your own key> NAIVE_PAGE_URL=<the page's address> node packages/naive/src/interfaces/page/first-passkey.ts
//
// An assistant's key gets none. The link's secret stands after the #, so a browser never sends it in an address.
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { CannotRun, isNaiveError } from "../../core/effect/errors.ts";
import { out } from "../../core/effect/print.ts";
import { runMain } from "../../core/effect/run.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";

/** The address of the link, for whoever holds this key. */
export const firstLink = Effect.fn("page.firstLink")(function* (key: Redacted.Redacted, page: string) {
  const records = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* records.connect(Redacted.value(key));
  const [made] = yield* records.as(who, sql<{ secret: string }>`select sign_in.first_passkey() as secret`);
  return `${new URL("/first", page).href}#${made!.secret}`;
});

if (import.meta.url === `file://${process.argv[1]}`) await runMain(Config.all({ key: Config.Redacted("NAIVE_KEY"), page: Config.String("NAIVE_PAGE_URL") }).pipe(
  Effect.flatMap((c) => firstLink(c.key, c.page)), Effect.flatMap((link) => out(`Open this in your own browser within 15 minutes, to add your passkey:\n${link}`)),
  Effect.provide(RecordsLive.pipe(Layer.provideMerge(PgClient.layerConfig({ url: Config.Redacted("NAIVE_DATABASE_URL"), maxConnections: Config.succeed(1) })))),
  Effect.mapError((e) => isNaiveError(e) ? e : new CannotRun({ message: String(e.message), cause: e }))));
