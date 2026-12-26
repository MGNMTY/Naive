// A real Postgres for a test: the one at NAIVE_OWNER_URL, or one of the test's own in a new folder, removed after it.
import { spawnSync } from "node:child_process";
import { chownSync, existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";

/** The one major version the tests run on: what Neon gives a new project. */
export const POSTGRES_VERSION = "18";

/**
 * Refuses, with the tagged `Refused` error, a Postgres whose major version is not POSTGRES_VERSION. `found` is what the
 * server or `initdb` says it is ("16.16", "18.7 (Ubuntu ...)"), undefined when there is none; `where` names the machine
 * or the server. Skeleton: refuses nothing yet.
 */
export const mustBeOurs = (_found: string | undefined, _where: string): void => {};

export type TestServer = {
  /** The address of one database, signed in as one role. */
  readonly url: (_role: string, _database: string) => string;
  readonly sql: <A>(_database: string, _work: Effect.Effect<A, unknown, SqlClient.SqlClient>) => Promise<A>;
  /** Makes an empty database and names it. */
  readonly database: () => Promise<string>;
  readonly stop: () => void;
};

const freePort = (): Promise<number> => new Promise((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address() as { port: number }; s.close(() => { done(port); }); }); });
/** Where Postgres's own programs are, under `root` or else on the path. Skeleton: the newest version that is installed. */
export const programs = (root = "/usr/lib/postgresql"): string => {
  const newest = existsSync(root) ? readdirSync(root).toSorted((a, b) => Number(b) - Number(a))[0] : undefined;
  return newest ? join(root, newest, "bin") : "";
};

export const startPostgres = async (): Promise<TestServer> => {
  const given = process.env["NAIVE_OWNER_URL"];
  let at = given ?? "", stop = (): void => {};
  if (given === undefined) {
    const folder = mkdtempSync(join(tmpdir(), "naive-pg-")), port = await freePort(), data = join(folder, "data");
    const id = (flag: string): number => Number(spawnSync("id", [flag, "postgres"], { encoding: "utf8" }).stdout);
    // Postgres will not run as root, so there it runs as the postgres user.
    const root = process.getuid?.() === 0, user = root ? { uid: id("-u"), gid: id("-g") } : {};
    if (root) chownSync(folder, user.uid!, user.gid!);
    const run = (name: string, args: readonly string[]): void => {
      const r = spawnSync(join(programs(), name), args, { ...user, cwd: folder, encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] });
      if (r.status !== 0) throw new Error(`${name}: ${r.error?.message ?? r.stderr}`);
    };
    run("initdb", ["-D", data, "-U", "owner", "--auth=trust", "-E", "UTF8", "--locale=C"]);
    // 112 connections is what Neon's smallest size allows.
    run("pg_ctl", ["-D", data, "-w", "-l", join(folder, "log"), "-o", `-p ${port} -c max_connections=112 -c listen_addresses=127.0.0.1 -c unix_socket_directories=${folder}`, "start"]);
    at = `postgres://owner@127.0.0.1:${port}/postgres`;
    stop = () => { run("pg_ctl", ["-D", data, "-m", "immediate", "stop"]); rmSync(folder, { recursive: true, force: true }); };
  }
  const url = (role: string, database: string): string => { const u = new URL(at); if (role !== "owner") u.username = role; u.pathname = `/${database}`; return u.href; };
  const sql: TestServer["sql"] = (database, work) => Effect.runPromise(work.pipe(Effect.provide(PgClient.layer({ url: Redacted.make(url("owner", database)), maxConnections: 1 }))) as Effect.Effect<never>);
  for (const role of ["naive_app", "naive_jobs"]) await sql("postgres", Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${role}') then create role ${role} login; end if; end $$`)));
  let made = 0;
  const database = async (): Promise<string> => {
    const name = `naive_test_${process.pid}_${made++}`;
    await sql("postgres", Effect.flatMap(SqlClient.SqlClient, (s) => s`create database ${s(name)}`));
    return name;
  };
  return { url, sql, database, stop };
};
