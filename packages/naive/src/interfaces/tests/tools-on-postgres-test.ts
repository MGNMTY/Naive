// What a harness can do with a business whose records are on Postgres, over the real MCP server and a real Postgres.
//   node packages/naive/src/interfaces/tests/tools-on-postgres-test.ts
import { after, test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";

const pg = await startPostgres();
after(() => { pg.stop(); });
const db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.provide(NodeFs)));
await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k)));
const sql = <A = Record<string, unknown>>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A & object>(q)));

type Line = { readonly id?: number; readonly result?: { readonly instructions?: string; readonly isError?: boolean; readonly tools?: readonly { readonly name: string }[]; readonly resources?: readonly unknown[]; readonly content?: readonly { readonly text: string }[] } };
type Answer = Readonly<Record<string, unknown>>;
let made = 0;
/** A new test business with a founder, a co-founder and a helper who may read and write only solutions. */
const business = async () => {
  const id = `test-business-${++made}`;
  await pg.sql(db, found({
    business: { id, name: "Test business" }, gated: ["icp"],
    rights: { founder: { "*": ["read", "write", "approve"] }, helper: { "validation-solution": ["read", "write"] } },
    people: [["ada", "founder"], ["ben", "founder"], ["hal", "helper"]].map(([p, role]) => ({ id: `${id}-${p!}`, name: `Test person ${p!}`, role: role!, key: `${id}-${p!}`, aiKey: `${id}-${p!}-ai` })),
  }));
  return id;
};
const serverEnv = (t: TestContext, key: string) => { const empty = mkdtempSync(join(tmpdir(), "naive-tools-")); t.after(() => { rmSync(empty, { recursive: true, force: true }); }); return { empty, env: { ...ENV, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_KEY: key, MENTURA_WORKSPACE: empty } }; };
const stopped = (t: TestContext, child: ChildProcess): void => { t.after(() => { child.kill(); }); };

/** A harness with one key, at the other end of the real server over stdio. */
const harness = async (t: TestContext, key: string) => {
  const { empty, env } = serverEnv(t, key), server = spawn(process.execPath, [fileURLToPath(new URL("../mcp/server.ts", import.meta.url))], { env, stdio: ["pipe", "pipe", "inherit"] });
  stopped(t, server);
  const waits = new Map<number, (_l: Line) => void>();
  createInterface({ input: server.stdout }).on("line", (l) => { const m = JSON.parse(l) as Line; if (m.id !== undefined) waits.get(m.id)?.(m); });
  let n = 0;
  const rpc = (method: string, params: unknown = {}): Promise<Line> => new Promise((done) => { const id = ++n; waits.set(id, done); server.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`); });
  const hello = await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "test", version: "0" } });
  const call = async (name: string, args: Answer = {}): Promise<{ readonly no: boolean; readonly text: string }> => { const { result } = await rpc("tools/call", { name, arguments: args }); return { no: result!.isError === true, text: result!.content![0]!.text }; };
  return {
    hello, rpc, call, empty,
    ok: async (name: string, args: Answer = {}): Promise<Answer> => { const r = await call(name, args); assert.ok(!r.no, r.text); return JSON.parse(r.text) as Answer; },
    no: async (name: string, args: Answer = {}): Promise<string> => { const r = await call(name, args); assert.ok(r.no, `expected a no, got ${r.text}`); return r.text; },
  };
};
const LIMIT = { timeout: 60_000 };
const solution = (statement: string): Answer => ({ statement, alternatives: ["doing nothing"], evidence: [] });
const ROUTE = "validation/solution";

test("a harness is offered only tools that work here, and is told to start with one of them", LIMIT, async (t) => {
  const b = await business(), h = await harness(t, `${b}-ada-ai`), names = (await h.rpc("tools/list")).result!.tools!.map((x) => x.name);
  assert.deepEqual(names.filter((n) => !/library|routes|template/.test(n)).sort(), ["mentura_decisions", "mentura_process", "mentura_read", "mentura_ventures", "mentura_write"]);
  for (const n of h.hello.result!.instructions!.match(/mentura_\w+/g)!) assert.ok(names.includes(n), n);
  assert.match(await h.no("mentura_setup"), /works on a business folder/);
  assert.equal((await h.rpc("resources/list")).result!.resources!.length, 1);
  assert.deepEqual(await h.ok("mentura_ventures"), [{ id: b, name: "Test business" }]);
});

test("what an assistant writes is saved, reads back with its version, and stands in Postgres as the assistant's", LIMIT, async (t) => {
  const b = await business(), h = await harness(t, `${b}-ada-ai`);
  assert.deepEqual(await h.ok("mentura_read", { route: ROUTE }), { record: null, waits: [] });
  assert.deepEqual(await h.ok("mentura_write", { route: ROUTE, record: solution("one") }), { saved: `${ROUTE}@1` });
  const got = await h.ok("mentura_read", { route: ROUTE, venture: b });
  assert.equal(got["version"], `${ROUTE}@1`);
  assert.equal((got["record"] as Answer)["statement"], "one");
  assert.equal(got["approved"], false);
  assert.deepEqual(await sql(`select type, n, person, via, approved from version where business = '${b}'`), [{ type: "validation-solution", n: 1, person: `${b}-ada`, via: "their AI", approved: false }]);
  assert.deepEqual(readdirSync(h.empty), [], "nothing was written in a folder");
});

test("a change to a record nobody read, or that somebody changed since, is refused and loses nothing", LIMIT, async (t) => {
  const b = await business(), [h, other] = await Promise.all([harness(t, `${b}-ada-ai`), harness(t, `${b}-ben-ai`)]);
  await h.ok("mentura_write", { route: ROUTE, record: solution("one") });
  assert.match(await other.no("mentura_write", { route: ROUTE, record: solution("blind") }), /Read it, and name its version/);
  const both = await Promise.all([h, other].map((x, i) => x.call("mentura_write", { route: ROUTE, record: solution(`two, by ${i}`), derived_from: [`${ROUTE}@1`] })));
  assert.equal(both.filter((x) => x.no).length, 1, JSON.stringify(both));
  assert.equal((await sql(`select 1 from version where business = '${b}'`)).length, 2);
});

test("a change that needs a yes waits, is listed, and an assistant cannot say yes, also with a founder's own key", LIMIT, async (t) => {
  const b = await business(), record = { who: "a test customer" };
  for (const key of [`${b}-ada-ai`, `${b}-ada`]) {
    const h = await harness(t, key), route = `strategy/icp/${key}`, did = await h.ok("mentura_write", { route, record: { ...record, id: key } });
    assert.ok(typeof did["waits"] === "string", JSON.stringify(did));
    const waiting = (await h.ok("mentura_decisions"))["waiting"] as readonly Answer[];
    assert.ok(waiting.some((d) => d["draft"] === did["waits"] && d["route"] === route), JSON.stringify(waiting));
    assert.deepEqual(await h.ok("mentura_read", { route }), { record: null, waits: [did["waits"]] });
  }
  assert.deepEqual(await sql(`select 1 from version where business = '${b}'`), []);
  assert.deepEqual(await sql(`select 1 from draft where business = '${b}' and via is null`), [], "nothing counts as written by the person");
});

test("a harness sees and writes only what its person may, in its own business", LIMIT, async (t) => {
  const b = await business(), c = await business(), h = await harness(t, `${b}-hal-ai`), theirs = await harness(t, `${c}-ada-ai`);
  await theirs.ok("mentura_write", { route: ROUTE, record: solution("of another business") });
  assert.deepEqual(await h.ok("mentura_read", { route: ROUTE }), { record: null, waits: [] });
  assert.match(await h.no("mentura_read", { route: ROUTE, venture: c }), /your key opens/);
  assert.match(await h.no("mentura_read", { route: "strategy/icp" }), /may not read/);
  await h.no("mentura_write", { route: "strategy/icp/x", record: { id: "x", who: "x" } });
  const stranger = await harness(t, "a-key-nobody-has");
  assert.match(await stranger.no("mentura_read", { route: ROUTE }), /not known/);
});

test("a call that makes no sense is refused in words, and the window goes on", LIMIT, async (t) => {
  const b = await business(), h = await harness(t, `${b}-ada-ai`);
  await h.no("mentura_read"); await h.no("mentura_read", { route: 7 });
  assert.match(await h.no("mentura_read", { route: "no/such/route" }), /no route of a record/);
  assert.match(await h.no("mentura_write", { route: ROUTE, record: solution("x"), derived_from: ["https://example.com"] }), /no version of a record/);
  await h.no("mentura_write", { route: ROUTE, record: solution("x"), derived_from: ["strategy/icp/nobody@4"] });
  await h.no("mentura_write", { route: ROUTE, record: { statement: 7 } });
  assert.match(await h.no("mentura_write", { route: "strategy/icp/x", record: { id: "y", who: "y" } }), /calls itself y/);
  assert.match(await h.no("mentura_write", { route: "strategy/icp", record: { who: "no id" } }), /is a list/);
  assert.deepEqual(await sql(`select 1 from version where business = '${b}'`), []);
  assert.deepEqual(await h.ok("mentura_read", { route: "strategy/icp" }), { records: [], of: 0 });
});

test("over HTTP nobody signs in yet, so a caller reaches no business with the server's own key", LIMIT, async (t) => {
  const b = await business(), { env } = serverEnv(t, `${b}-ada-ai`), port = 20_000 + Math.floor(Math.random() * 20_000);
  const api = spawn(process.execPath, [fileURLToPath(new URL("../cli/api.ts", import.meta.url)), "--port", String(port)], { env, stdio: ["ignore", "pipe", "pipe"] });
  stopped(t, api);
  // It listens once it says so. Node's own warnings come before that, and a server that ends first never listened.
  await new Promise<void>((done, fail) => {
    let said = "", wrong = "";
    api.stdout.on("data", (d) => { said += String(d); if (said.includes("mentura API on http")) done(); });
    api.stderr.on("data", (d) => { wrong += String(d); });
    api.once("exit", (code) => { fail(new Error(`the server ended with ${code} before it listened: ${wrong}`)); });
  });
  const post = async (method: string, params: unknown): Promise<string> => (await fetch(`http://127.0.0.1:${port}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-06-18" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) })).text();
  for (const name of ["mentura_read", "mentura_process", "mentura_ventures"]) assert.match(await post("tools/call", { name, arguments: { route: ROUTE, process: "1.1.1" } }), /signing in over HTTP is not built/, name);
  assert.doesNotMatch(await post("tools/list", {}), /mentura_(read|write|process|decisions|ventures)"/);
  assert.deepEqual(await sql(`select 1 from run where business = '${b}'`), []);
});
