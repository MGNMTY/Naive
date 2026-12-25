// A question of a business reaches the person at a harness, and nothing the harness says counts as their answer
// (docs/master/A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md, EE-554). Every test starts
// the real MCP server over stdio on a new business and the real process 1.1.1, and speaks as Claude Code 2.1.358 was
// seen to speak on 2026-12-25. Each one runs on a business in a folder and on one on Postgres, where the harness holds the
// key of the founder's assistant and the founder answers with their own. What Claude Code itself does with it is run by hand on each new version (H-28).
//   node packages/naive/src/interfaces/tests/ask-in-harness-test.ts
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const PERSON = "Test Person", PAGE = "https://page.example";
const ENV = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k))), NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" };

/** Magnanimity on its first day: how the harness and the person reach it, and what it holds. */
type Business = {
  readonly harness: Readonly<Record<string, string>>;
  /** Runs `naive process` as the person at their own terminal. */
  readonly naive: (_args: readonly string[]) => Promise<string>;
  readonly by: string;
  /** What the business holds that no run wrote for itself, by name. */
  readonly holds: () => Promise<readonly string[]>;
};
const terminal = (file: string, first: readonly string[], last: readonly string[], env: Readonly<Record<string, string>>) => (args: readonly string[]): Promise<string> => new Promise((done) => {
  const child = spawn(process.execPath, [at(file), ...first, ...args, ...last], { env: { ...ENV, ...env } }), heard: string[] = [];
  for (const s of [child.stdout, child.stderr]) s.setEncoding("utf8").on("data", (x: string) => heard.push(x));
  child.on("close", () => { done(heard.join("")); });
});

const inFolder = (): Promise<Business> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-ask-"));
  for (const [rel, v] of Object.entries({
    "venture.json": { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
    "people/people.json": { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: PERSON, role: "founder" }], updated: "2026-12-25" },
  })) { const f = join(dir, "magnanimity", rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(v)); }
  return Promise.resolve({ harness: { MENTURA_WORKSPACE: dir }, by: PERSON, naive: terminal("../cli/naive.ts", ["process"], ["--venture", join(dir, "magnanimity")], {}), holds: () => Promise.resolve(readdirSync(dir, { recursive: true, encoding: "utf8" })) });
};

const pg = await startPostgres();
after(() => { pg.stop(); });
const onPostgres = async (): Promise<Business> => {
  const db = await pg.database(), empty = mkdtempSync(join(tmpdir(), "naive-ask-"));
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
    people: [{ id: "test-person", name: PERSON, role: "founder", key: "test-key-founder", aiKey: "test-key-assistant" }],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const env = (key: string) => ({ NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_KEY: key, MENTURA_WORKSPACE: empty });
  return {
    harness: env("test-key-assistant"), by: "test-person", naive: terminal("../cli/process.ts", [empty], [], env("test-key-founder")),
    // A file in the folder would mean that part of the business was not kept in Postgres.
    holds: async () => [...readdirSync(empty, { recursive: true, encoding: "utf8" }), ...(await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (q) => q<{ name: string }>`select type || '/' || id || '@' || n || case when via is null then ' by the person' else '' end as name from version`))).map((x) => x.name)],
  };
};

type Line = { readonly id?: string | number; readonly method?: string; readonly params?: { readonly mode?: string; readonly url?: string; readonly message?: string; readonly elicitationId?: string }; readonly result?: { readonly protocolVersion?: string; readonly content?: readonly { readonly text: string }[] } };
type Says = "accept" | "decline" | "cancel" | null;
const LINKS = { elicitation: { form: {}, url: {} } };

/** A harness at the other end of the real server, that answers each question of ours with `says`, or not at all. */
const harness = async (to: Business, capabilities: unknown, says: Says, page: string | null = PAGE) => {
  const child = spawn(process.execPath, [at("../mcp/server.ts")], { env: { ...ENV, ...to.harness, ...(page === null ? {} : { NAIVE_PAGE_URL: page }) }, stdio: ["pipe", "pipe", "inherit"] });
  const lines: Line[] = [], wakes = new Set<() => void>();
  let n = 0;
  const send = (m: unknown): void => { child.stdin.write(`${JSON.stringify(m)}\n`); };
  createInterface({ input: child.stdout }).on("line", (l) => {
    const m = JSON.parse(l) as Line;
    lines.push(m);
    if (m.method === "elicitation/create" && says !== null) send({ jsonrpc: "2.0", id: m.id, result: { action: says } });
    for (const w of wakes) w();
  });
  // The guard is idle time, not total time: it fails when the server says nothing for 40 seconds, never because a
  // busy runner made the whole exchange slow. A hung server still fails it; a loaded one does not.
  const until = (is: (l: Line) => boolean): Promise<Line> => new Promise((done, fail) => {
    const quiet = (): void => { fail(new Error(`nothing for 40 seconds, after:\n${lines.map((l) => JSON.stringify(l)).join("\n").slice(-3000)}`)); };
    let late = setTimeout(quiet, 40_000);
    const look = (): void => {
      clearTimeout(late);
      const l = lines.find(is);
      if (l) { wakes.delete(look); done(l); return; }
      late = setTimeout(quiet, 40_000);
    };
    wakes.add(look); look();
  });
  const rpc = (method: string, params: unknown): Promise<Line> => { const id = ++n; send({ jsonrpc: "2.0", id, method, params }); return until((l) => l.id === id && l.method === undefined); };
  const hello = await rpc("initialize", { protocolVersion: "2025-11-25", capabilities, clientInfo: { name: "test", version: "0" } });
  const run = async (more: Readonly<Record<string, string>> = {}): Promise<string> => (await rpc("tools/call", { name: "mentura_process", arguments: { venture: "magnanimity", ...more } })).result!.content![0]!.text;
  return { hello, run, send, until, lines, asked: () => lines.filter((l) => l.method === "elicitation/create"), stop: () => { child.kill(); } };
};
for (const [where, business] of [["a folder", inFolder], ["Postgres", onPostgres]] as const) describe(`a question in a harness, from a business in ${where}`, { concurrency: 3 }, () => {
  test("AP-2: accept is not an answer: the question stays open and nothing is written for the person", async () => {
    const b = await business(), h = await harness(b, LINKS, "accept");
    try {
      const said = await h.run({ process: "1.1.1" });
      assert.equal(h.hello.result?.protocolVersion, "2025-11-25");
      assert.equal(h.asked().length, 1);
      assert.match(said, /not an answer/);
      const code = h.asked()[0]!.params!.elicitationId!;
      assert.match(await b.naive([]), new RegExp(`Question ${code}\\.`), "it is still asked in the terminal");
      assert.ok(!(await b.holds()).some((f) => /strategy\/problem\.json$|by the person$/.test(f)), "no record was written");
    } finally { h.stop(); }
  });

  test("AP-8: a cancel is not a no, and a decline is not put again in this window but stays open", async () => {
    for (const [says, words] of [["cancel", /not a no/], ["decline", /not put to them again/]] as const) {
      const b = await business(), h = await harness(b, LINKS, says);
      try {
        assert.match(await h.run({ process: "1.1.1" }), words);
        const first = h.asked()[0]!.params!.elicitationId!;
        await h.run();
        assert.ok(!h.asked().slice(1).some((l) => l.params?.elicitationId === first), "it is not put twice here");
        assert.match(await b.naive([]), new RegExp(`Question ${first}\\.`));
      } finally { h.stop(); }
    }
  });

  test("AP-9, AP-7: several questions give one link, which says how many wait and holds no word of the business", async () => {
    const b = await business(), h = await harness(b, LINKS, "accept");
    try {
      await h.run({ process: "1.1.1" });
      assert.equal(h.asked().length, 1);
      const p = h.asked()[0]!.params!;
      assert.equal(p.mode, "url");
      assert.match(p.url!, /^https:\/\/page\.example\/q\/[a-z0-9]{5}$/);
      assert.match(p.message!, /more questions wait there/);
      assert.doesNotMatch(JSON.stringify(p), /magnanimity|Test Person/i);
    } finally { h.stop(); }
  });

  test("AP-5: once a person settled it at another door the harness is told, and what it says after that changes nothing", async () => {
    const b = await business(), h = await harness(b, LINKS, null);
    try {
      const run = h.run({ process: "1.1.1" }), put = await h.until((l) => l.method === "elicitation/create"), code = put.params!.elicitationId!;
      const text = await b.naive([]), needs = [...text.split(/(?=Question \w+\. )/).find((q) => q.startsWith(`Question ${code}.`))!.matchAll(/^ {4}(\w+) \(needed\)/gm)].map((m) => m[1]!);
      assert.match(await b.naive(["yes", code, "--by", b.by, ...needs.flatMap((k) => ["--set", `${k}=TEST ONLY ${k}`])]), /Your yes is recorded/);
      await h.until((l) => l.method === "notifications/elicitation/complete" && l.params?.elicitationId === code);
      const before = await b.holds();
      h.send({ jsonrpc: "2.0", id: put.id, result: { action: "accept" } });
      h.send({ jsonrpc: "2.0", id: put.id, result: { action: "accept" } });
      await run;
      assert.deepEqual(await b.holds(), before);
      assert.ok(!h.lines.some((l) => "error" in l), "a late answer is no error either");
    } finally { h.stop(); }
  });

  test("a harness with no links gets the page's address as text, and with no page the questions are as they were", async () => {
    for (const [capabilities, page, words] of [[{}, PAGE, /answers on Naive's page: https:\/\/page\.example\/q\//], [{ elicitation: {} }, PAGE, /answers on Naive's page/], [LINKS, null, /Question \w+\./]] as const) {
      const b = await business(), h = await harness(b, capabilities, "accept", page);
      try {
        const said = await h.run({ process: "1.1.1" });
        assert.match(said, words);
        assert.equal(h.asked().length, 0);
        if (page === null) assert.doesNotMatch(said, /page/i);
      } finally { h.stop(); }
    }
  });

  test("a page's address that a harness must not open is no page", async () => {
    const b = await business(), h = await harness(b, LINKS, "accept", "http://page.example");
    try { await h.run({ process: "1.1.1" }); assert.equal(h.asked().length, 0); } finally { h.stop(); }
  });
});
