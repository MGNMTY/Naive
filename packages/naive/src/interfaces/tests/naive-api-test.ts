// Tests `naive api` (packages/naive/src/interfaces/cli/api.ts): the HTTP API started as a harness registers the
// capability registry's route lock, so a write to a locked capability's route is refused over HTTP and an open route
// answers, as through the CLI.
//
//   node packages/naive/src/interfaces/tests/naive-api-test.ts

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../../records/index.ts";

const ws = mkdtempSync(join(tmpdir(), "naive-api-"));
cpSync(join(ROOT, "packages/naive/src/records/examples/software"), ws, { recursive: true });
const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws };
delete env.MENTURA_ACTOR_ID;

const port = 43000 + Math.floor(Math.random() * 2000);
const child = spawn("node", [join(ROOT, "packages/naive/src/interfaces/cli/naive.ts"), "api", "--port", String(port)], { cwd: ws, env, stdio: ["ignore", "pipe", "pipe"], detached: true });
let failed = false;
try {
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("naive api did not start in 30s")), 30000);
    child.stdout!.on("data", (b: Buffer) => { if (String(b).includes(`127.0.0.1:${port}`)) { clearTimeout(t); resolve(); } });
    child.on("exit", (c) => reject(new Error(`naive api exited ${c}`)));
  });
  type Body = { ok: boolean; capability_locked?: unknown };
  const ask = async (p: string, init?: RequestInit) => { const r = await fetch(`http://127.0.0.1:${port}${p}`, init); return { status: r.status, body: (await r.json()) as Body }; };
  // Relay is in discovery before d3-talk exits, so site-build, which covers the offer message, is not open yet.
  const locked = await ask("/ventures/relay/marketing/message/offer", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: "offer", statement: "x" }) });
  assert.equal(locked.body.ok, false, "a write to a locked capability's route is refused");
  assert.equal(locked.body.capability_locked, "site-build", "the refusal names the capability");
  const open = await ask("/ventures/relay/strategy/problem");
  assert.equal(open.body.ok, true, "an open route answers");
  console.log("ok   naive api refuses a write to a locked capability's route and answers an open one");
} catch (e) {
  failed = true;
  console.log(`FAIL naive api\n     ${(e as Error).message}`);
} finally {
  // naive runs the API as its own child, so stop the whole process group.
  try { process.kill(-child.pid!, "SIGTERM"); } catch { child.kill(); }
}
if (failed) process.exit(1);
console.log("\nall passed");
