// What a person's no to a sandbox's network rule sends to OpenShell as their reason, and keeps in the rules log. An
// approval keeps an agent's reasons on the decision beside the person's (EE-031), so only a reason the provenance log
// says the person gave is sent. openshell-for-tests.ts stands in for OpenShell: this proves the bridge, not a real one.
//
//   node packages/naive/src/engine/agents/openshell-reason-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runPromise, runSync } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { approve, founderName, propose } from "../decisions.ts";
import { boxes, openshell, putBox } from "./openshell-for-tests.ts";
import { RULES_LOG, syncProposals, syncSandboxes, type CommandRunner } from "./openshell-bridge.ts";
import { deploy, move } from "./workers.ts";
for (const key of ["MENTURA_READS_AS_OF", "MENTURA_ACTOR_ID", "MENTURA_ACTOR", "MENTURA_MODEL", "MENTURA_PERSON", "NAIVE_RUNTIME"]) Reflect.deleteProperty(process.env, key);

const AGENTS = "The worker does not need this host", THEIRS = "The host is not ours";
const init = new URL("../init-venture.ts", import.meta.url).pathname;

/** A business with one active worker whose sandbox asked for one network rule, and the decision filed for it. */
const asked = async () => {
  const ws = mkdtempSync(join(tmpdir(), "openshell-reason-")), dir = join(ws, "ventures/lab"), host = mkdtempSync(join(tmpdir(), "openshell-host-"));
  const made = spawnSync(process.execPath, [init, dir, "lab", "--type", "software-startup"], { encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: ws } });
  assert.equal(made.status, 0, made.stderr);
  const person = founderName(dir), calls: string[][] = [];
  const run: CommandRunner = (args) => { calls.push([...args]); return openshell(host, args); };
  const opts = { api: { host: "api.naive.test", port: 443 }, run, prover: () => ({ status: null, stdout: "", stderr: "", error: Object.assign(new Error("not found"), { code: "ENOENT" }) }) };
  const worker = runSync(deploy(dir, { role: "strategy-agent", by: "strategy-agent", sponsor: person, task: "Read a competitor's page.", writes: ["purpose/competitor/*"] }));
  runSync(move(dir, worker.id, { event: "activate", by: person }));
  const box = (await runPromise(syncSandboxes(dir, { api: opts.api, run }))).applied[0]?.sandbox_id ?? "", had = boxes(host)[box];
  assert.ok(had, "the worker's sandbox is there");
  putBox(host, box, { ...had, chunks: [{ id: "d1", status: "pending", rule: "rule_d1", endpoints: "mail.example.com:443 [L7 rest, allow POST /send]", binaries: "/usr/bin/node" }] });
  const id = (await runPromise(syncProposals(dir, opts))).filed[0]?.decision ?? "";
  const question = (JSON.parse(readFileSync(ventureFile(dir, `decisions/${id}.decision.json`), "utf8")) as { question: string }).question;
  return {
    says: () => assert.equal(propose(dir, { id, question, reasons: [{ claim: AGENTS, kind: "against" }] }, { agentId: "strategy-agent" }).ok, true),
    denies: (...claims: string[]) => assert.equal(approve(dir, id, { by: person, answer: "deny", ...(claims.length ? { reasons: claims.map((claim) => ({ claim, kind: "against" as const })) } : {}) }).ok, true),
    sent: async () => {
      const done = await runPromise(syncProposals(dir, opts));
      assert.deepEqual(done.applied.map((row) => row.answer), ["deny"]);
      const reject = calls.find((args) => args[0] === "rule" && args[1] === "reject") ?? [];
      const line = JSON.parse(readFileSync(ventureFile(dir, RULES_LOG), "utf8").trim()) as { reason: string };
      return { told: reject[reject.indexOf("--reason") + 1], kept: line.reason };
    },
  };
};

test("an agent's reason against a rule is not sent as the person's when they give none", async () => {
  const b = await asked();
  b.says();
  b.denies();
  assert.deepEqual(await b.sent(), { told: "denied", kept: "denied" });
});
test("the person's own reason is sent, not the agent's that stands before it", async () => {
  const b = await asked();
  b.says();
  b.denies(THEIRS);
  assert.deepEqual(await b.sent(), { told: THEIRS, kept: THEIRS });
});
test("a reason the person says in the agent's own words is theirs", async () => {
  const b = await asked();
  b.says();
  b.denies(AGENTS);
  assert.deepEqual(await b.sent(), { told: AGENTS, kept: AGENTS });
});
