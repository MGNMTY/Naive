// A Postgres of a test's own, the size of Neon's smallest (112 connections), made in a new folder and removed after it.
import { execFileSync, spawnSync } from "node:child_process";
import { chownSync, existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../naive/src/core/effect/fs.ts";
import { type Founding, found, makeTables } from "../../naive/src/store/postgres/tables.ts";
import { makeJobTables } from "../src/jobs.ts";

const bin = (() => {
  const root = "/usr/lib/postgresql", newest = existsSync(root) ? readdirSync(root).sort((a, b) => Number(b) - Number(a))[0] : undefined;
  return newest ? join(root, newest, "bin") : "";
})();

export type Postgres = { readonly url: (_role: string, _database: string) => string; readonly sql: <A>(_database: string, _work: Effect.Effect<A, unknown, SqlClient.SqlClient>) => Promise<A>; readonly stop: () => void };

export const startPostgres = async (port: number, settings: readonly string[] = []): Promise<Postgres> => {
  const folder = mkdtempSync(join(tmpdir(), "naive-pg-"));
  // Postgres will not run as root, so there it runs as the postgres user.
  const root = process.getuid?.() === 0, user = root ? { uid: Number(execFileSync("id", ["-u", "postgres"])), gid: Number(execFileSync("id", ["-g", "postgres"])) } : {};
  if (root) chownSync(folder, user.uid!, user.gid!);
  const data = join(folder, "data"), run = (name: string, args: string[]) => {
    const r = spawnSync(join(bin, name), args, { ...user, cwd: folder, encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] });
    if (r.status !== 0) throw new Error(`${name}: ${r.stderr}`);
  };
  run("initdb", ["-D", data, "-U", "owner", "--auth=trust", "-E", "UTF8", "--locale=C"]);
  const options = ["max_connections=112", "listen_addresses=127.0.0.1", `unix_socket_directories=${folder}`, ...settings].map((s) => `-c ${s}`).join(" ");
  run("pg_ctl", ["-D", data, "-w", "-l", join(folder, "log"), "-o", `-p ${port} ${options}`, "start"]);
  const url = (role: string, database: string) => `postgres://${role}:x@127.0.0.1:${port}/${database}`;
  const sql: Postgres["sql"] = (database, work) => Effect.runPromise(work.pipe(Effect.provide(PgClient.layer({ url: Redacted.make(url("owner", database)), maxConnections: 1 }))) as Effect.Effect<never>);
  await sql("postgres", Effect.gen(function* () { const s = yield* SqlClient.SqlClient; yield* s`create role naive_app login`; yield* s`create role naive_jobs login`; }));
  return { url, sql, stop: () => { run("pg_ctl", ["-D", data, "-m", "immediate", "stop"]); if (statSync(folder).isDirectory()) rmSync(folder, { recursive: true, force: true }); } };
};

/** A database with Naive's tables, the engine's tables, and a table that stands for the outside world. */
export const makeDatabase = async (pg: Postgres, name: string, businesses: readonly Founding[]) => {
  await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (s) => s`create database ${s(name)}`));
  await pg.sql(name, Effect.gen(function* () {
    const s = yield* SqlClient.SqlClient;
    yield* makeTables;
    yield* Effect.forEach(businesses, found);
    yield* s`create schema world`;
    yield* s`create table world.act (key text primary key, asked int not null default 1)`;
    yield* s`create table world.point (key text primary key)`;
    yield* s`grant usage on schema world to naive_jobs`;
    yield* s`grant select, insert, update on all tables in schema world to naive_jobs`;
  }).pipe(Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", name))));
};
