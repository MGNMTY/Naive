// The business a use of this function starts from when it is played on Postgres (.claude/skills/verify-naive): the product's
// own tables and one founder in the empty database the runner gives. No shipped command does that yet, so a use says it in
// its first lines. After this the use puts nothing in: its steps are commands.
//
// `words` stand in for a model. They are saved as answers.json beside the business, and a step hands them to the product
// with `--fixtures`, which is the product's own way to rehearse. `files` are what the founder has written on the computer.
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs, writeJson } from "../../../../core/effect/fs.ts";
import { makeJobTables } from "../../../../store/postgres/jobs.ts";
import { found, makeTables } from "../../../../store/postgres/tables.ts";

const KEY = "test-key-founder";
/** What `naive new` calls the founder in the folder. On Postgres `--by` takes an id and no name, so it is the id there. */
export const FOUNDER = "Founder";
/** The day of the play, so that a saved answer that names a year holds on any day. */
const NOW = "2026-06-01T09:00:00Z";

export const aFounderOnPostgres = Effect.fn("aFounderOnPostgres")(function* (given: { readonly folder: string; readonly database?: string }, words: Readonly<Record<string, unknown>>, files: Readonly<Record<string, unknown>> = {}) {
  const owner = given.database ?? "", as = (role: string): string => owner.replace("//owner@", `//${role}@`);
  yield* Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe("do $$ begin create role naive_app login; create role naive_jobs login; end $$")).pipe(Effect.andThen(makeTables), Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: FOUNDER, name: "Test Founder", role: "founder", key: KEY }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(PgClient.layer({ url: Redacted.make(owner) })));
  yield* makeJobTables(Redacted.make(owner));
  const answers = Object.fromEntries(Object.entries(words).map(([prompt, records]) => [prompt, [JSON.stringify(records)]]));
  for (const [name, value] of Object.entries({ "answers.json": { answers }, ...files })) yield* writeJson(join(given.folder, name), value);
  return { ...given, env: { NAIVE_DATABASE_URL: as("naive_app"), NAIVE_JOBS_URL: as("naive_jobs"), NAIVE_KEY: KEY, NAIVE_NOW: NOW } };
}, Effect.provide(NodeFs));
