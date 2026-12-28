// A link that nobody opens holds nothing up in a harness's window (H-17 of
// docs/master/A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md, EE-554). Each test starts the
// real MCP server over stdio and the real process 1.1.1 on a new business in a folder, with a harness that never answers.
//   node packages/naive/src/interfaces/tests/held-call-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

type Line = { readonly id?: string | number; readonly method?: string; readonly params?: { readonly elicitationId?: string }; readonly result?: { readonly content?: readonly { readonly text: string }[] } };
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k)));

/** A harness that shows links and says nothing to them, at the other end of the real server. */
const silentHarness = async (t: TestContext) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-held-"));
  for (const [file, value] of Object.entries({
    "venture.json": { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
    "people/people.json": { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-25" },
  })) { const at = join(dir, "magnanimity", file); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(value)); }
  const server = spawn(process.execPath, [fileURLToPath(new URL("../mcp/server.ts", import.meta.url))], {
    env: { ...ENV, MENTURA_WORKSPACE: dir, NAIVE_PAGE_URL: "https://page.example", NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" }, stdio: ["pipe", "pipe", "inherit"],
  });
  // Also when the test runs out of time, because a server that is left would keep the whole run waiting.
  t.after(() => { server.kill(); rmSync(dir, { recursive: true, force: true }); });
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

test("H-17: the call that put a link ends, and the next one is answered while the link is open", LIMIT, async (t) => {
  const h = await silentHarness(t);
  const first = h.work({ process: "1.1.1" }), put = await h.until((l) => l.method === "elicitation/create");
  assert.match(await first, /nobody has opened it yet/);
  assert.match(await h.work(), new RegExp(`Question ${put.params!.elicitationId!}\\.`));
  assert.ok(!h.lines.some((l) => l.method === "notifications/cancelled"), "the link is still in the window");
});

test("H-17: when the harness leaves, the server ends, though a link is still open", LIMIT, async (t) => {
  const h = await silentHarness(t);
  void h.work({ process: "1.1.1" });
  await h.until((l) => l.method === "elicitation/create");
  h.leave();
  assert.equal(await h.ended, "ended");
});
