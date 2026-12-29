// A founder whose business is on Postgres types the commands the terminal shows them: they see the decisions a process
// opened, take one, and write a record a process lacks. What they type reaches the business on Postgres and never the
// folder they stand in. Every record is a test record, and every command is run as its own program.
//   node packages/naive/src/interfaces/tests/terminal-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";

const NAIVE = fileURLToPath(new URL("../cli/naive.ts", import.meta.url)), FOUNDER = "test-key-founder", AI = "test-key-founders-ai", BOOKKEEPER = "test-key-bookkeeper", ID = "common-complaint";
const VENTURE = { id: "test-business", name: "Test Business", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: false, knowledge: false, operations: false, evidence: false } };
const OPEN = { id: ID, question: "What do we do about delivery?", options: ["correct the cause", "leave it"], status: "open", reasons: [{ claim: "Two customers complained of it", kind: "context" }], provenance: { drafted_by: { kind: "agent", id: "test-agent" } } };
const PROBLEM = { statement: "Test value: bread goes stale by noon", segment: "Test cafes", evidence: [] };

// Before the test's own Postgres starts: the writer below is this file run again, and it writes on the one the test started.
if (process.argv[2] === "child") {
  const { signedIn, signOut } = await import("../signed-in.ts");
  await runPromise(signedIn((dir) => Effect.gen(function* () {
    const keeper = (yield* Keeper)(dir);
    for (const [place, rec, person] of JSON.parse(process.argv[3]!) as readonly Put[]) {
      const w = yield* keeper.write({ run: "test-run", task: "6.5.2.3.N1", actor: "program:6.5.2", ...(person ? { person } : {}) }, place, rec as never, [], []);
      if (!w.ok || w.held) throw new Error(JSON.stringify(w));
    }
  })));
  await signOut();
  process.exit(0);
}

const pg = await startPostgres();
after(() => { pg.stop(); });

/** A business on a database of its own, and the folder of another copy of it, where nothing may be written. */
const business = async (decision: Record<string, unknown> | null = OPEN) => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-terminal-"));
  after(() => { rmSync(dir, { recursive: true, force: true }); });
  writeFileSync(join(dir, "venture.json"), JSON.stringify(VENTURE)); mkdirSync(join(dir, "decisions")); mkdirSync(join(dir, "strategy"));
  writeFileSync(join(dir, `decisions/${ID}.decision.json`), JSON.stringify({ ...OPEN, question: "The folder's own question" }));
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "test-business", name: "Test Business" },
    people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER, aiKey: AI }, { id: "test-bookkeeper", name: "Ana Books", role: "bookkeeper", key: BOOKKEEPER }],
    rights: { founder: { "*": ["read", "write", "approve"] }, bookkeeper: { invoice: ["read", "write"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|NODE_TEST)/.test(k))), NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db) };
  /** One command as whoever holds the key types it: what it said, and its exit code. */
  const typed = (cwd: string) => (key: string, ...args: readonly string[]) => new Promise<{ readonly said: string; readonly code: number | null }>((done) => {
    const p = spawn(process.execPath, [NAIVE, ...args], { cwd, env: { ...env, NAIVE_KEY: key }, stdio: ["ignore", "pipe", "pipe"] });
    let said = "";
    p.stdout.on("data", (b) => { said += String(b); }); p.stderr.on("data", (b) => { said += String(b); });
    p.on("close", (code) => { done({ said, code }); });
  });
  const as = typed(dir);
  const kept = async (type: string) => (await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<{ id: string; n: number; value: Record<string, unknown> & { readonly provenance?: Readonly<Record<string, unknown>> }; person: string; via: string | null }>(`select id, n, value, person, via from version where type = '${type}' order by id, n`)))).map((r) => r);
  const file = join(dir, "given.json"), input = (v: unknown): string => { writeFileSync(file, JSON.stringify(v)); return file; };
  const folder = (): string => JSON.stringify(readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f !== "given.json").sort().map((f) => { try { return [f, readFileSync(join(dir, f), "utf8")]; } catch { return [f]; } }));
  const before = folder();
  // The records are written as the program itself would write them, through the keeper, in a process of their own.
  if (decision) await wrote(env, [["venture", { id: "test-business", value: VENTURE }, "test-person"], ["decisions", { id: ID, value: decision }, null]]);
  return { as, typed, kept, input, unchanged: () => { assert.equal(folder(), before, "something was written in the folder"); } };
};
type Put = readonly [string, { readonly id: string; readonly value: object }, string | null];
/** Writes records on Postgres by the keeper a run writes through. */
const wrote = async (env: Readonly<Record<string, string | undefined>>, puts: readonly Put[]): Promise<void> => new Promise((done, fail) => {
  const p = spawn(process.execPath, [fileURLToPath(import.meta.url), "child", JSON.stringify(puts)], { env: { ...env, NAIVE_KEY: FOUNDER }, stdio: ["ignore", "inherit", "inherit"] });
  p.on("close", (code) => { if (code === 0) done(); else fail(new Error("the test records were not written")); });
});

describe("the terminal of a business on Postgres", () => {
  test("naive decisions lists what waits on Postgres, with the command for each answer, and nothing of the folder", async () => {
    const b = await business(), { said, code } = await b.as(FOUNDER, "decisions");
    assert.equal(code, 0, said);
    for (const words of [OPEN.question, "Two customers complained of it", `naive decide ${ID} --by <you> --answer "correct the cause"`, `naive decide ${ID} --by <you> --answer "leave it"`]) assert.ok(said.includes(words), `${words} is not in:\n${said}`);
    assert.ok(!said.includes("The folder's own question"), said);
  });

  test("the command it shows decides it there, signed by the person, and it waits no more", async () => {
    const b = await business(), { said, code } = await b.as(FOUNDER, "decide", ID, "--by", "test-person", "--answer", "leave it", "--confirm", ID);
    assert.equal(code, 0, said);
    const now = (await b.kept("decision-record")).at(-1)!;
    assert.deepEqual([now.value["status"], now.value["answer"], now.value.provenance?.["approved_by"], now.value.provenance?.["phase"], now.person, now.via], ["decided", "leave it", "test-person", "discovery", "test-person", null]);
    assert.ok(!(await b.as(FOUNDER, "decisions")).said.includes(OPEN.question));
    b.unchanged();
  });

  test("a decision is not taken without its id typed again, by the founder's AI, by a name that is not theirs, or twice", async () => {
    const b = await business(), decide = (key: string, by: string, ...more: readonly string[]) => b.as(key, "decide", ID, "--by", by, "--answer", "leave it", ...more), typed = ["--confirm", ID];
    for (const [got, why] of [[await decide(FOUNDER, "test-person"), /--confirm common-complaint/], [await decide(AI, "test-person", ...typed), /assistant is signed in here/], [await decide(FOUNDER, "Ana Books", ...typed), /not who is signed in/], [await decide(BOOKKEEPER, "Ana Books", ...typed), /may not read decision-record/]] as const) {
      assert.notEqual(got.code, 0, got.said); assert.match(got.said, why);
    }
    assert.equal((await b.kept("decision-record")).length, 1);
    await decide(FOUNDER, "test-person", ...typed);
    const twice = await decide(FOUNDER, "test-person", ...typed);
    assert.notEqual(twice.code, 0); assert.match(twice.said, /already decided/);
    assert.equal((await b.kept("decision-record")).length, 2);
    b.unchanged();
  });

  test("a person is known by their id, their name or their first name, as in a folder", async () => {
    for (const name of ["test-person", "Test Person", "test person", "Test"]) {
      const b = await business(), { said, code } = await b.as(FOUNDER, "decide", ID, "--by", name, "--answer", "leave it", "--confirm", ID);
      assert.equal(code, 0, `${name}: ${said}`);
      assert.equal((await b.kept("decision-record")).at(-1)!.value.provenance?.["approved_by"], "test-person");
    }
  });

  test("a record written by the command the terminal shows is the person's own, on Postgres, and can be read back", async () => {
    const b = await business(), write = await b.as(FOUNDER, "strategy/problem", "write", "--input", b.input(PROBLEM), "--as", "person", "--by", "Test Person");
    assert.equal(write.code, 0, write.said);
    const now = (await b.kept("problem")).concat(await b.kept("validation-problem"));
    assert.deepEqual(now.map((r) => [r.value["statement"], r.person, r.via]), [[PROBLEM.statement, "test-person", null]]);
    assert.ok((await b.as(FOUNDER, "strategy/problem", "read")).said.includes(PROBLEM.statement));
    b.unchanged();
  });

  test("a record already there is changed by the same command, and both versions are kept", async () => {
    const b = await business(), write = (v: unknown) => b.as(FOUNDER, "strategy/problem", "write", "--input", b.input(v), "--as", "person", "--by", "Test Person"), segment = "Test bakeries";
    for (const v of [PROBLEM, { ...PROBLEM, segment }]) { const { said, code } = await write(v); assert.equal(code, 0, said); }
    const now = (await b.kept("problem")).concat(await b.kept("validation-problem"));
    assert.deepEqual(now.map((r) => [r.n, r.value["segment"], r.person]), [[1, PROBLEM.segment, "test-person"], [2, segment, "test-person"]]);
    b.unchanged();
  });

  test("a name that is not theirs is refused with who is signed in, by name and id", async () => {
    const b = await business(), { said, code } = await b.as(FOUNDER, "decide", ID, "--by", "Ana Books", "--answer", "leave it", "--confirm", ID);
    assert.notEqual(code, 0); assert.match(said, /Ana Books is not who is signed in here\. That is Test Person \(test-person\)/);
  });

  test("a record that is not whole is refused with what is wrong, and an AI writes none in a person's name", async () => {
    const b = await business(), args = (v: unknown) => ["strategy/problem", "write", "--input", b.input(v), "--as", "person", "--by", "Test Person"] as const;
    const bad = await b.as(FOUNDER, ...args({ statement: 4 }));
    assert.notEqual(bad.code, 0); assert.match(bad.said, /statement/);
    const ai = await b.as(AI, ...args(PROBLEM));
    assert.notEqual(ai.code, 0); assert.match(ai.said, /assistant is signed in here/);
    assert.equal((await b.kept("problem")).length + (await b.kept("validation-problem")).length, 0);
    b.unchanged();
  });

  test("every command works from a folder that is no business, because the key says which business it is", async () => {
    const b = await business(), empty = mkdtempSync(join(tmpdir(), "naive-nowhere-"));
    after(() => { rmSync(empty, { recursive: true, force: true }); });
    for (const args of [["process"], ["decisions"], ["decide", ID, "--by", "test-person", "--answer", "leave it", "--confirm", ID]]) {
      const { said, code } = await b.typed(empty)(FOUNDER, ...args);
      assert.equal(code, 0, `${args[0]}: ${said}`); assert.doesNotMatch(said, /no venture here/);
    }
    assert.deepEqual(readdirSync(empty), []);
    b.unchanged();
  });

  test("a command that reaches only a folder says so on Postgres, and changes nothing", async () => {
    const b = await business();
    for (const args of [["withdraw", ID, "--by", "test-person", "--confirm", ID], ["reopen", ID, "--by", "test-person"], ["strategy/problem", "write", "--input", b.input(PROBLEM)]]) {
      const { said, code } = await b.as(FOUNDER, ...args);
      assert.notEqual(code, 0, said); assert.match(said, args[0] === "strategy/problem" ? /--as person/ : /does not work on Postgres yet/);
    }
    b.unchanged();
  });
});
