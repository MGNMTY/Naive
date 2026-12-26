#!/usr/bin/env node
// What an agent meets when its change needs a person's decision (EE-054, EE-058): over the MCP server it proposes the
// decision, its write is refused while the decision waits, a person decides in the CLI, and the same write goes
// through. Runs the real server and the real CLI on a temporary copy of the example workspace.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { ventureFile } from "../../core/venture-paths.ts";
import { nowMs } from "../../platform/clock.ts";

const repo = new URL("../../../../..", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: unknown, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };
const tmp = mkdtempSync(join(tmpdir(), "decision-lock-"));
const ws = join(tmp, "workspace");
cpSync(join(repo, "packages/naive/src/records/examples/workspace"), ws, { recursive: true });
const venture = "tandem", dir = join(ws, "ventures", venture);
const env = { ...process.env, MENTURA_WORKSPACE: ws };

// The agent's side: an MCP client over stdio.
const server = spawn("node", [join(repo, "packages/naive/src/interfaces/mcp/server.ts")], { env, stdio: ["pipe", "pipe", "inherit"] });
/** A JSON-RPC reply from the MCP server: only the fields this test reads. */
type RpcReply = { id: number, result: { isError?: boolean, content: { text: string }[] } };
const pending = new Map<number, (m: RpcReply) => void>();
let next = 1;
createInterface({ input: server.stdout }).on("line", (l) => { const m = JSON.parse(l) as RpcReply; pending.get(m.id)?.(m); pending.delete(m.id); });
const rpc = (method: string, params: unknown): Promise<RpcReply> => new Promise((res) => { const id = next++; pending.set(id, res); server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n"); });
const tool = async (name: string, args: unknown) => { const r = (await rpc("tools/call", { name, arguments: args })).result; return { error: r.isError === true, body: JSON.parse(r.content[0]!.text) as Record<string, unknown> }; };
const decide = (confirm: string) => spawnSync("node", [join(repo, "packages/naive/src/interfaces/cli/mentura.ts"), "decide", "reposition-shop-app", "--venture", venture, "--by", "Founder", "--confirm", confirm], { env, encoding: "utf8" });

try {
  await rpc("initialize", { protocolVersion: "2025-06-18", clientInfo: { name: "test-agent", version: "0.1" } });
  const proposed = await tool("mentura_propose_decision", { venture, agent_id: "builder", model: "scripted", decision: {
    id: "reposition-shop-app", question: "Do we reposition the shop app around payroll first?", at: "products", name: "shop-app.reposition",
    answer: "Yes: lead with payroll, which owners named as the worst admin job.", due: new Date(nowMs() + 864e5).toISOString().replace(/\.\d+Z$/, "Z"),
    outcomes: [{ id: "trial-signups", projected: "Ten shops start a trial within two weeks of the change", measure: "Trial sign-ups" }],
    unlocks: [{ activity: "Rewrite the product card", routes: ["purpose/product/*"], for: ["builder"] }] } });
  expect("an agent's decision waits for a person's approval", !proposed.error && proposed.body.awaiting === "approval", proposed.body);

  const file = ventureFile(dir, "products/shop-app.json");
  const before = readFileSync(file, "utf8");
  const record = { ...JSON.parse(before) as Record<string, unknown>, description: "Payroll first, then bookings and stock, for small service shops" };
  const write = (more: Record<string, unknown>) => tool("mentura_write", { venture, route: "purpose/product/shop-app", record, agent_id: "builder", note: "reposition around payroll", ...more });

  const early = await write({});
  expect("the write is refused until the decision is made", early.error && /locked until decision reposition-shop-app/.test(String(early.body.error)), early.body);
  const named = await write({ decision: "reposition-shop-app" });
  expect("naming the decision does not open it while it waits", named.error, named.body);
  expect("a refused write changes nothing", readFileSync(file, "utf8") === before);

  const wrong = decide("something-else");
  expect("a confirm that is not the decision's id decides nothing", wrong.status !== 0, wrong.stdout);
  expect("and the write stays refused", (await write({ decision: "reposition-shop-app" })).error);

  const yes = decide("reposition-shop-app");
  expect("a person decides, in the CLI", yes.status === 0, yes.stderr);
  const after = await write({ decision: "reposition-shop-app" });
  expect("the same write goes through once a person decided", !after.error, after.body);
  expect("and the record holds the change", (JSON.parse(readFileSync(file, "utf8")) as { description?: string }).description === record.description);
} finally {
  server.kill();
  rmSync(tmp, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} test(s) failed`); process.exit(1); }
console.log("all decision lock tests pass");
