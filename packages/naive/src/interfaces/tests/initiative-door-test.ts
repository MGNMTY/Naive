#!/usr/bin/env node
// An initiative's lifecycle through the router (the APQC fold, section 2.3) on a venture made with init-venture: a
// person starts one, an agent's start is held, no write suspends it, a person's included, only a person resumes
// one, and a write that moves an initiative's phase is refused until that door is built.
//
//   node packages/naive/src/interfaces/tests/initiative-door-test.ts

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "initiative-door-"));
const dir = join(ws, "v");

const env = (): NodeJS.ProcessEnv => {
  const e: NodeJS.ProcessEnv = { ...process.env };
  for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(e, k);
  return e;
};

type Result = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean } };
const write = (id: string, input: unknown, agent?: string): Promise<Result> =>
  call({ venture: "v", workspace: ws, route: `foundation/initiatives/${id}`, action: "write", ...(agent ? { actor_id: agent } : { actor: "person" as const }), input }) as Promise<Result>;
const stored = (id: string): Record<string, unknown> => JSON.parse(readFileSync(join(dir, `foundation/initiatives/${id}.json`), "utf8")) as Record<string, unknown>;
const rec = (id: string, status: string, extra: Record<string, unknown> = {}) => ({ id, name: `The ${id} initiative`, serves: ["revenue"], status, ...extra });

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8", env: env() });
  expect("init-venture makes the venture", init.status === 0, init.stderr);
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] }, null, 2));

  const proposed = await write("export", rec("export", "proposed"));
  expect("a person proposes an initiative", proposed.ok === true && stored("export")["status"] === "proposed", proposed);
  const agentStart = await write("export", rec("export", "active"), "strategy-agent");
  expect("an agent's start is held as a draft for a person", agentStart.ok === true && agentStart.result?.draft === true, agentStart);
  expect("the record still says proposed", stored("export")["status"] === "proposed", stored("export"));

  const started = await write("launch", rec("launch", "active", { phase: "validation" }));
  expect("a person writes a new initiative active, in its own phase", started.ok === true && stored("launch")["status"] === "active", started);

  const suspendByWrite = await write("launch", rec("launch", "suspended", { phase: "validation" }));
  expect("no write suspends an initiative, a person's included: only the clock does",
    suspendByWrite.ok === false && /only the clock suspends/.test(suspendByWrite.error ?? "") && suspendByWrite.gate_rule === "record-lifecycle", suspendByWrite);
  expect("the refusal wrote nothing", stored("launch")["status"] === "active", stored("launch"));

  const moved = await write("launch", rec("launch", "active", { phase: "beachhead" }));
  expect("a write that moves an initiative's phase is refused until its phase door is built", moved.ok === false && /phase change/.test(moved.error ?? ""), moved);

  // A suspension the clock made, written as the record stands, then resumed.
  writeFileSync(join(dir, "foundation/initiatives/launch.json"), JSON.stringify(rec("launch", "suspended", { phase: "validation" }), null, 2));
  const agentResume = await write("launch", rec("launch", "active", { phase: "validation" }), "strategy-agent");
  expect("an agent's resume is refused, not held", agentResume.ok === false && /only a person resumes/.test(agentResume.error ?? ""), agentResume);
  const resumed = await write("launch", rec("launch", "active", { phase: "validation" }));
  expect("a person resumes it", resumed.ok === true && stored("launch")["status"] === "active", resumed);
} finally {
  rmSync(ws, { recursive: true, force: true });
}

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log("\nall passed");
