// A link that nobody opens holds nothing up in a harness's window when the business is on Postgres (H-17 of
// docs/master/A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md, EE-554). The same two cases
// as held-call-test.ts, which runs them on a business in a folder: the real MCP server over stdio, the real process
// 1.1.1 and a real local Postgres, with a harness that holds the key of the founder's assistant and never answers.
//   node packages/naive/src/interfaces/tests/held-call-on-postgres-test.ts
import { after, test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";

type Line = { readonly id?: string | number; readonly method?: string; readonly params?: { readonly elicitationId?: string }; readonly result?: { readonly content?: readonly { readonly text: string }[] } };
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k)));
const pg = await startPostgres();
after(() => { pg.stop(); });

/** A harness that shows links and says nothing to them, on a new business in a database of its own. */
const silentHarness = async (t: TestContext) => {
  const db = await pg.database(), empty = mkdtempSync(join(tmpdir(), "naive-held-"));
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
    people: [{ id: "test-person", name: "Test Person", role: "founder", key: "test-key-founder", aiKey: "test-key-assistant" }],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const server = spawn(process.execPath, [fileURLToPath(new URL("../mcp/server.ts", import.meta.url))], {
    env: { ...ENV, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_KEY: "test-key-assistant", MENTURA_WORKSPACE: empty, NAIVE_PAGE_URL: "https://page.example", NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" }, stdio: ["pipe", "pipe", "inherit"],
  });
  // Also when the test runs out of time, because a server that is left would keep the whole run waiting.
  t.after(() => { server.kill(); rmSync(empty, { recursive: true, force: true }); });
  const ended = new Promise<"ended">((done) => { server.on("exit", () => { done("ended"); }); });
  const lines: Line[] = [], look = new Set<() => void>();
  createInterface({ input: server.stdout }).on("line", (l) => { lines.push(JSON.parse(l) as Line); for (const f of look) f(); });
  const until = (is: (_line: Line) => boolean): Promise<Line> => new Promise((done) => {
    const f = (): void => { const l = lines.find(is); if (l) { look.delete(f); done(l); } };
    look.add(f); f();
  });
  let n = 0;
  const rpc = (method: string, params: unknown): Promise<Line> => { const id = ++n; server.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`); return until((l) => l.id === id && l.method === undefined); };
  await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: { elicitation: { form: {}, url: {} } }, clientInfo: { name: "test", version: "0" } });
  return {
    lines, until, ended,
    work: async (args: Readonly<Record<string, string>> = {}): Promise<string> => (await rpc("tools/call", { name: "mentura_process", arguments: { venture: "magnanimity", ...args } })).result!.content![0]!.text,
    leave: (): void => { server.stdin.end(); },
  };
};
// The link stays in the window for four minutes, so a call that waited for it would run into this.
const LIMIT = { timeout: 60_000 };

test("H-17 on Postgres: the call that put a link ends, and the next one is answered while the link is open", LIMIT, async (t) => {
  const h = await silentHarness(t);
  const first = h.work({ process: "1.1.1" }), put = await h.until((l) => l.method === "elicitation/create");
  assert.match(await first, /nobody has opened it yet/);
  assert.match(await h.work(), new RegExp(`Question ${put.params!.elicitationId!}\\.`));
  assert.ok(!h.lines.some((l) => l.method === "notifications/cancelled"), "the link is still in the window");
});

test("H-17 on Postgres: when the harness leaves, the server ends, though a link is still open", LIMIT, async (t) => {
  const h = await silentHarness(t);
  void h.work({ process: "1.1.1" });
  await h.until((l) => l.method === "elicitation/create");
  h.leave();
  assert.equal(await h.ended, "ended");
});
