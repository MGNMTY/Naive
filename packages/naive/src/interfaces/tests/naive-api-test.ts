// Tests `naive api` (packages/naive/src/interfaces/cli/api.ts): the HTTP API started as a harness registers the
// capability registry's route lock, so a write to a locked capability's route is refused over HTTP and an open route
// answers, as through the CLI.
//
//   node packages/naive/src/interfaces/tests/naive-api-test.ts

import assert from "node:assert/strict";
import { cpSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../../records/index.ts";
import { startApi, type StartedApi } from "./api-for-tests.ts";

const ws = mkdtempSync(join(tmpdir(), "naive-api-"));
cpSync(join(ROOT, "packages/naive/src/records/examples/software"), ws, { recursive: true });
const env: NodeJS.ProcessEnv = { ...process.env, MENTURA_WORKSPACE: ws };
delete env.MENTURA_ACTOR_ID;

let api: StartedApi | undefined;
let failed = false;
try {
  api = await startApi({ cwd: ws, env });
  const { port } = api;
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
  api?.stop();
}
if (failed) process.exit(1);
console.log("\nall passed");
