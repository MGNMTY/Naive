// The tests for Neon (./on-neon-test.ts), tested without Neon: with nothing to run on they say "not run", a dead address
// passes nothing, a server that holds anything is refused, and each body holds on a local Postgres and fails there once the
// rule it guards is broken in its own database. Nothing here reaches Neon.
//   node packages/naive/src/store/postgres/on-neon-rehearsal-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import { FetchHttpClient, HttpClient, HttpClientResponse } from "effect/http";
import * as SqlClient from "effect/sql/SqlClient";
import { cleaner, neonControl, type Settings, whyOf } from "./neon-for-tests.ts";
import { check, summary } from "./on-neon-test.ts";
import { startPostgres } from "./postgres-for-tests.ts";

// These tests only ever use a server of their own.
delete process.env["NAIVE_OWNER_URL"];
const PASSWORD = "test-only-password", OWNER = "test_neon_owner";
/** A server as Neon's is: it asks for a password, and the owner of its databases is no superuser. */
const server = async () => {
  const pg = await startPostgres();
  after(() => { pg.stop(); });
  const root = (q: string, database = "postgres") => pg.sql(database, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<Record<string, unknown>>(q)));
  await root("drop role naive_app, naive_jobs, naive_page");
  await root(`create role ${OWNER} login createdb createrole bypassrls password '${PASSWORD}'`);
  await root(`grant pg_signal_backend, pg_read_all_data, pg_write_all_data to ${OWNER}`);
  writeFileSync(String((await root("show hba_file"))[0]!["hba_file"]), "host all owner 127.0.0.1/32 trust\nhost all all 127.0.0.1/32 scram-sha-256\n");
  await root("select pg_reload_conf()");
  const u = new URL(pg.url("owner", "postgres")); u.username = OWNER; u.password = PASSWORD;
  const settings: Settings = { direct: Redacted.make(u.href), pooled: null, key: null, project: null, branch: null };
  const rehearse = (only: readonly string[] = [], spoil: Readonly<Record<string, readonly string[]>> = {}, patience?: "2 seconds") =>
    Effect.runPromise(check({ settings, rehearse: true, only, spoil, warn: () => Effect.void, ...(patience ? { patience } : {}) }).pipe(Effect.provide(FetchHttpClient.layer)));
  /** What is on the server beside what was there before these tests. */
  const holds = async () => (await root("select datname as x from pg_database where datname not in ('postgres', 'template0', 'template1') union all select rolname from pg_roles where rolname like 'naive%' order by 1")).map((r) => r["x"]);
  return { root, address: u.href, settings, rehearse, holds };
};
const [first, second] = await Promise.all([server(), server()]), { root, address, settings } = first;

const command = (env: Readonly<Record<string, string>>, ...args: readonly string[]) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [fileURLToPath(new URL("./on-neon-test.ts", import.meta.url)), ...args], { encoding: "utf8", env: { PATH: process.env["PATH"], HOME: process.env["HOME"], ...env } });
  return { status, stdout, stderr };
};
type Line = { readonly id: string; readonly says: string; readonly state: string; readonly why: string };
const states = (json: string) => (JSON.parse(json) as readonly Line[]).map((t) => `${t.id} ${t.state}`);
const NOT_RUN = Array.from({ length: 12 }, (_, i) => `N${i + 1} not-run`);

test("with no address, twelve are not run, and nothing reads as passed", () => {
  const { status, stdout } = command({});
  assert.equal(status, 0);
  assert.equal(stdout.match(/^N\d+ +not run /gm)?.length, 12);
  assert.match(stdout, /^0 passed, 0 failed, 12 not run$/m);
  const json = command({}, "--json");
  assert.equal(json.status, 0); assert.deepEqual(states(json.stdout), NOT_RUN);
  assert.equal(command({ NAIVE_NEON_URL: "" }).status, 0, "an empty setting is none");
});

test("with an address where nothing answers, or that is no address, it fails and passes nothing", () => {
  for (const [url, ...more] of [["postgres://x@127.0.0.1:1/x"], ["postgres://x:a-secret-word@127.0.0.1:1/x", "--rehearse"], ["not an address a-secret-word"]] as const) {
    const { status, stdout, stderr } = command({ NAIVE_NEON_URL: url }, "--json", ...more);
    assert.equal(status, 1); assert.deepEqual(states(stdout), NOT_RUN);
    assert.match(stderr, /nothing answers|not a Postgres address/); assert.doesNotMatch(stdout + stderr, /a-secret-word/);
  }
  assert.equal(command({}, "--jsn").status, 2); assert.equal(command({}, "N13").status, 2);
});

test("a Postgres that is not Neon runs nothing unless it is a rehearsal, and is left as it was", async () => {
  const { status, stdout, stderr } = command({ NAIVE_NEON_URL: address }, "--json");
  assert.equal(status, 1); assert.deepEqual(states(stdout), NOT_RUN); assert.match(stderr, /this is not Neon/);
  assert.deepEqual(await first.holds(), []);
  // One sign of Neon alone is not Neon.
  await root("create role neon_superuser");
  try { assert.match(command({ NAIVE_NEON_URL: address }).stderr, /this is not Neon/); } finally { await root("drop role neon_superuser"); }
  assert.match(command({ NAIVE_NEON_URL: "postgres://x@ep-test-1-pooler.nowhere.invalid/x" }).stderr, /pooled address/);
});

test("a server that holds anything is refused, wherever it is, and nothing on it is touched", async () => {
  const refuses = async (why: RegExp, make: readonly (readonly [string, string?])[], undo: readonly (readonly [string, string?])[]) => {
    for (const [q, db] of make) await root(q, db);
    const before = await first.holds();
    try {
      const { status, stdout, stderr } = command({ NAIVE_NEON_URL: address }, "--rehearse", "--json", "N5");
      assert.equal(status, 1, String(why)); assert.deepEqual(states(stdout), ["N5 not-run"]);
      assert.match(stderr, /refused, because the server is not empty/); assert.match(stderr, why);
      assert.deepEqual(await first.holds(), before);
    } finally { for (const [q, db] of undo) await root(q, db); }
  };
  await refuses(/the table or view public\.theirs/, [["create table theirs (x int)"]], [["drop table theirs"]]);
  await refuses(/database shop already holds the table or view sales\.orders/, [["create database shop"], ["create schema sales", "shop"], ["create table sales.orders (x int)", "shop"]], [["drop database shop"]]);
  await refuses(/the function public\.f/, [["create function f() returns int language sql return 1"]], [["drop function f()"]]);
  await refuses(/the type public\.mood/, [["create type mood as enum ('good')"]], [["drop type mood"]]);
  await refuses(/a large object/, [["select lo_create(4711)"]], [["select lo_unlink(4711)"]]);
  await refuses(/the role naive_app/, [["create role naive_app"]], [["drop role naive_app"]]);
  await refuses(/left by an earlier run/, [["create database naive_neon_test_left"]], [["drop database naive_neon_test_left"]]);
  // Somebody else's database that the owner cannot open may hold something too.
  await refuses(/the database closed may hold something/, [["create database closed"], ["revoke connect on database closed from public"], [`revoke pg_read_all_data from ${OWNER}`]], [["drop database closed"], [`grant pg_read_all_data to ${OWNER}`]]);
});

/** The rule each test guards, broken in that test's own database, and what the test then says. */
const BROKEN: Readonly<Record<string, readonly [rule: string, says: RegExp, ...sql: readonly string[]]>> = {
  N1: ["an open run is kept for whoever comes next", /the same question is there after the sleep/,
    // Without this a run outlives the connections of its first day. With it, it is seen for as long as one of them is open.
    "create policy only_who_was_there on run as restrictive for select using (exists (select 1 from pg_stat_activity where datname = current_database() and backend_start <= run.opened))"],
  N2: ["a call that left is remembered", /nobody knows any more whether the mail left/,
    "drop trigger has_outreach on call", "create function forgets() returns trigger language plpgsql as $$ begin if new.job = 'mail-send' then delete from call where call = new.call; end if; return null; end $$", "create trigger forgets after insert on call for each row execute function forgets()"],
  N3: ["who is asking ends with the transaction", /what nobody was told|what .* was told/,
    "do $do$ begin execute replace(replace(pg_get_functiondef('sign_in(text, text)'::regprocedure), '''''), true)', '''''), false)'), 'else sealed(words) end, true)', 'else sealed(words) end, false)'); end $do$",
    "create or replace function sealed(words text) returns text language sql stable security definer set search_path = public, pg_temp as $$ select md5(words) $$"],
  N4: ["the engine's role may use the engine's tables", /permission denied/, "revoke all on all tables in schema jobs from naive_jobs"],
  N5: ["a record is written once from one version of it", /one delivery of two was taken|nor is a later one/, "alter table version drop constraint version_pkey cascade",
    "do $do$ begin execute replace(pg_get_functiondef('change(text, text, int, json, jsonb, text, jsonb)'::regprocedure), 'coalesce(kept.n, 0) <> from_n', 'false'); end $do$"],
  N6: ["a job that rests is due when it said", /the next copy finished the job/,
    "create function jobs.later() returns trigger language plpgsql as $$ begin new.deliver_at := new.deliver_at + 3600000; return new; end $$", "create trigger later before insert on jobs.cluster_messages for each row when (new.deliver_at is not null) execute function jobs.later()"],
  N7: ["a finished step is kept", /only the step that was cut off may run twice|the second copy finished the job/,
    "create function jobs.lost() returns trigger language plpgsql as $$ begin return null; end $$", "create trigger lost before insert on jobs.cluster_replies for each row execute function jobs.lost()"],
  N8: ["an address that was deleted is refused", /the address is refused under a new code/, "drop trigger forgotten on contact_detail"],
  N9: ["deleting takes the details out", /the parent does not hold them any more/, "create or replace function forget(who_code text) returns int language sql as $$ select 0 $$"],
  N10: ["every table has row rights", /every table has row rights/, "alter table said disable row level security"],
  N11: ["our part of a send is quick", /the most that is quick/, "create function slow() returns trigger language plpgsql as $$ begin if new.job = 'mail-send' then perform pg_sleep(2.1); end if; return new; end $$", "create trigger slow before insert on call for each row execute function slow()"],
  N12: ["what was taken is there", /what was taken is there, once/, "create function loses() returns trigger language plpgsql as $$ begin return null; end $$", "create trigger loses before insert on version for each row when (new.id = 'p-2') execute function loses()"],
};
describe("the bodies, on two servers at once", { concurrency: 2 }, () => {
  test("every body holds on a local Postgres, as a rehearsal and never as a pass, and leaves nothing behind", { timeout: 60_000 }, async () => {
    const { told, trouble, code } = await first.rehearse();
    assert.deepEqual(told.map((t) => `${t.id} ${t.state} ${t.state === "rehearsed" ? "" : t.why}`), NOT_RUN.map((x) => `${x.split(" ")[0]} rehearsed `));
    assert.deepEqual(trouble, []); assert.equal(code, 0);
    assert.match(summary(told), /^0 passed, 0 failed, 12 not run \(12 of them only rehearsed/);
    assert.deepEqual(await first.holds(), []);
    // What Naive does not have yet is named, so these cannot pass on Neon either.
    assert.deepEqual(told.filter((t) => t.why.includes("Needs: ")).map((t) => t.id), ["N5", "N6", "N7", "N8", "N9", "N10", "N11", "N12"]);
  });

  describe("each test fails when the rule it guards is broken", { concurrency: 1 }, () => {
    for (const [id, [rule, says, ...sql]] of Object.entries(BROKEN)) test(`${id}: ${rule}`, { timeout: 45_000 }, async () => {
      const { told: [t], code } = await second.rehearse([id], { [id]: sql });
      assert.equal(t!.state, "failed", t!.why); assert.match(t!.why, says); assert.equal(code, 1);
    });
  });
});

test("a test that hangs fails, and what it made is taken away", async () => {
  const { told: [t], trouble } = await first.rehearse(["N5"], { N5: ["create or replace function hold_still() returns void language sql as $$ select pg_sleep(300) $$"] }, "2 seconds");
  assert.equal(t!.state, "failed"); assert.match(t!.why, /timed out/); assert.deepEqual(trouble, []); assert.deepEqual(await first.holds(), []);
});

describe("the control of Neon, over a stand-in for its API that answers as its description says", () => {
  const KEY = "test-only-neon-key", HOST = "ep-test-1.eu-central-1.aws.neon.tech";
  /** Projects with two computes, one of them somebody else's. */
  const api = (o: { readonly operation?: string; readonly busy?: number } = {}) => {
    const asked: string[] = [], keys = new Set<string | undefined>(); let looks = 0, busy = o.busy ?? 0;
    const branches = [{ id: "br-main", name: "main" }];
    const layer = HttpClient.make((request, url) => Effect.sync(() => {
      const path = url.pathname.replace("/api/v2/projects/test-project", ""), body = request.body._tag === "Uint8Array" ? JSON.parse(new TextDecoder().decode(request.body.body)) as Record<string, Record<string, unknown>> : {};
      asked.push(`${request.method} ${path}`); keys.add(request.headers["authorization"]);
      const give = (value: unknown, status = 200) => HttpClientResponse.fromWeb(request, new Response(JSON.stringify(value), { status }));
      assert.equal(url.origin, "https://console.neon.tech");
      if (request.method !== "GET" && busy-- > 0) return give({ message: "busy" }, 423);
      if (path === "/endpoints") return give({ endpoints: [{ id: "ep-other", host: "ep-other.neon.tech", branch_id: "br-main", current_state: "active" }, { id: "ep-test-1", host: HOST, branch_id: "br-main", current_state: "active" }] });
      if (path.startsWith("/operations/")) return give({ operation: { id: "op", status: looks++ === 0 ? "running" : o.operation ?? "finished" } });
      if (path === "/branches" && request.method === "GET") return give({ branches });
      if (path === "/branches") { branches.push({ id: "br-new", name: String(body["branch"]!["name"]) }); return give({ branch: { id: "br-new" }, endpoints: [{ id: "ep-new", host: "ep-new.neon.tech", branch_id: "br-new", current_state: "init" }], operations: [{ id: "op-1" }] }, 201); }
      if (path === "/branches/br-new/restore") { branches.push({ id: "br-old", name: String(body["preserve_under_name"]) }); return give({ branch: { id: "br-new" }, operations: [{ id: "op-2" }] }); }
      if (request.method === "DELETE") { branches.splice(branches.findIndex((b) => path === `/branches/${b.id}`), 1); return give({ branch: {}, operations: [] }); }
      return give({ endpoint: {}, operations: [{ id: "op-3" }] });
    }));
    return { asked, keys, branches, layer };
  };
  // Asking the server when it started goes to the local one, which never sleeps.
  const over = (a: ReturnType<typeof api>, branch = "br-main") => neonControl({ key: Redacted.make(KEY), project: "test-project", branch, at: new URL(`postgres://o:p@${HOST}/x`), url: () => Redacted.make(address), first: "postgres", password: Redacted.make("p") }).pipe(Effect.provideService(HttpClient.HttpClient, a.layer));

  test("it suspends the compute of the address, waits until that is done, and notices one that never slept", async () => {
    const a = api({ busy: 1 }), woke = await Effect.runPromise(over(a).pipe(Effect.flatMap((c) => c.sleep), Effect.flatMap((w) => Effect.exit(w))));
    assert.deepEqual(a.asked, ["GET /endpoints", "POST /endpoints/ep-test-1/suspend", "POST /endpoints/ep-test-1/suspend", "GET /operations/op-3", "GET /operations/op-3"]);
    assert.deepEqual([...a.keys], [`Bearer ${KEY}`]);
    assert.ok(woke._tag === "Failure" && /never suspended/.test(whyOf(woke.cause)));
  });
  test("it stops nothing when the settings name another branch, and an operation that failed is a failure", async () => {
    const a = api(), other = await Effect.runPromiseExit(over(a, "br-else"));
    assert.ok(other._tag === "Failure" && /not on the branch NEON_BRANCH_ID/.test(whyOf(other.cause))); assert.deepEqual(a.asked, ["GET /endpoints"]);
    const failed = await Effect.runPromiseExit(over(api({ operation: "failed" })).pipe(Effect.flatMap((c) => c.sleep)));
    assert.ok(failed._tag === "Failure" && /ended failed/.test(whyOf(failed.cause)));
  });
  test("a branch it made is restored on itself alone, and it and what the restore left are deleted, whatever happens between", { timeout: 20_000 }, async () => {
    const a = api();
    const seen = await Effect.runPromise(Effect.exit(Effect.scoped(Effect.gen(function* () {
      const b = yield* (yield* over(a)).branch("x");
      assert.match(Redacted.value(b.url("naive_app", "x")), /^postgres:\/\/naive_app:p@ep-new\.neon\.tech\/x$/);
      yield* b.restore("2026-12-25T00:00:00.000Z");
      assert.equal(yield* b.there, true);
      return yield* Effect.die("something went wrong");
    }))));
    assert.equal(seen._tag, "Failure");
    assert.deepEqual(a.asked.filter((x) => /POST|DELETE/.test(x)), ["POST /branches", "POST /branches/br-new/restore", "DELETE /branches/br-old", "DELETE /branches/br-new"]);
    assert.deepEqual(a.branches.map((b) => b.id), ["br-main"]);
  });
  test("no secret is printed", () => {
    const clean = cleaner({ ...settings, key: Redacted.make(KEY) }, [Redacted.make("a-role-password")]);
    assert.equal(clean(`${KEY} ${PASSWORD} a-role-password postgres://a:b@c/d`), "*** *** *** postgres://a:***@c/d");
  });
});
