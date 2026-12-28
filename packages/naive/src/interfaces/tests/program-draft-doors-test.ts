// Who may use the one write past a decision class (docs/master/B12-authority-and-threat-model/program-drafts.md): only
// the program runner, on every door a write comes through. A program drafts a campaign live; then an agent, a kit, a
// batch, the MCP server, the HTTP API, the agent filesystem and the CLI each try to change it, saying they are that
// program wherever the door lets them say anything, and each write waits as a draft. The mark the runner puts on its
// call does not survive JSON, and no other source file puts it on one.
//
//   node packages/naive/src/interfaces/tests/program-draft-doors-test.ts

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { asProgramRun } from "../../core/effect/program-run.ts";
import { create } from "../../engine/program/acts.ts";
import { activity, every, process as programOf, task } from "../../engine/program/program.ts";
import { programLayer, runProgram } from "../../engine/program/run.ts";
import { Campaign } from "../../records/types/campaign.record.ts";
import { write as writeFile } from "../../router/agent-files.ts";
import { batch } from "../../router/context.ts";
import { wrap } from "../../router/kit-boundary.ts";
import { call, type Answer, type CallArgs } from "../../router/router.ts";
import { route as api } from "../api/server.ts";
import { handle } from "../mcp/server.ts";

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "program-draft-doors-")), dir = join(ws, "v");
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON", "MENTURA_SESSION"]) Reflect.deleteProperty(process.env, k);
process.env["MENTURA_WORKSPACE"] = ws; // the MCP server and the HTTP API find the business there

const PLACE = "marketing/campaigns";
const campaign = (id: string) => ({ id, name: "Spring push", kind: "launch", status: "proposed" });
/** Each try has a campaign of its own, because one that has a held draft waiting holds every later write whoever makes it. */
const IDS = Array.from({ length: 14 }, (_x, i) => `c${i}`);
const unused = [...IDS];
/** A campaign the program drafted and nobody has touched, the call that would change it, and whether the change waited. */
const fresh = () => {
  const id = unused.pop()!, route = `${PLACE}/${id}`, next = { ...campaign(id), offer: "Two for one" };
  const live = (): unknown => JSON.parse(readFileSync(join(dir, `${route}.json`), "utf8"));
  assert.deepEqual(live(), campaign(id));
  return {
    route, next, live, ask: { venture: "v", workspace: ws, route, action: "write", input: next },
    /** The write waits for a person and the record is as the program left it. */
    waits: (r: Answer | { result?: unknown } | undefined) => {
      assert.equal((r?.result as { draft?: boolean } | undefined)?.draft, true, JSON.stringify(r).slice(0, 600));
      assert.deepEqual(live(), campaign(id));
    },
  };
};
const RUN = { run: "3.4.4", task: "3.4.4.1.N1" };
const marked = (ask: ReturnType<typeof fresh>["ask"]) => asProgramRun({ ...ask, actor: "agent", actor_id: "marketing-and-sales-agent" }, RUN);
/** What a caller can say in words that it is: the program's via, its session, and the mark's own words as plain JSON. */
const words = { via: "program", program: true, provenance: { agent: { id: "marketing-and-sales-agent", session: "run:3.4.4/3.4.4.1.N1" } } };

before(async () => {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
  const program = programOf({ id: "3.4.4", level: 3 }, { maxTries: 1, activities: { "3.4.4.1": activity({
    title: "Draft", entry: { says: "always", reads: [], holds: () => true }, exit: every("marketing/campaigns", "is there", () => null),
    tasks: { "3.4.4.1.N1": task.code.compute({ title: "Draft it", act: create(Campaign), reads: [], compute: () => IDS.map((id) => ({ id, value: campaign(id) })) }) },
  }) } });
  const rt = ManagedRuntime.make(programLayer(program, dir, {}, layerMemory));
  try { assert.equal((await rt.runPromise(runProgram(program, dir, {}))).outcome, "done"); } finally { await rt.dispose(); }
});
after(() => rmSync(ws, { recursive: true, force: true }));

test("the runner's own mark, on a live call, is what lets a write through", async () => {
  const { ask, live, next } = fresh();
  assert.equal(((await call(marked(ask))).result as { draft?: boolean }).draft, false);
  assert.deepEqual(live(), next);
});
test("an agent's own write is held", async () => { const { ask, waits } = fresh(); waits(await call({ ...ask, actor_id: "marketing-and-sales-agent" })); });
test("an agent that says it is a program is held", async () => { const { ask, waits } = fresh(); waits(await call({ ...ask, ...words } as CallArgs)); });
test("a call the runner marked, once it has been through JSON, is held", async () => {
  const { ask, waits } = fresh();
  waits(await call(JSON.parse(JSON.stringify(marked(ask))) as CallArgs));
});
test("a kit is held, whatever it is handed", async () => {
  const kit = wrap({ name: "desk", package: "marketing", boundary: { reads: [], writes: [`${PLACE}/*`], use_model: [] } });
  const said = fresh(), carried = fresh();
  said.waits(await kit({ ...said.ask, ...words } as CallArgs));
  carried.waits(await kit(marked(carried.ask)));
});
test("a batched call is held, whatever it is handed", async () => {
  const listed = async (c: object) => (await batch({ venture: "v", workspace: ws, via: "cli", calls: [c as { route: string; action: string }] }) as { result: Answer[] }).result[0];
  const said = fresh(), carried = fresh();
  said.waits(await listed({ ...said.ask, ...words }));
  carried.waits(await listed(marked(carried.ask)));
});
test("a person's call that carries the mark is not a program's, even in a process that is an agent's", async () => {
  const { ask, waits } = fresh();
  process.env["MENTURA_ACTOR"] = "agent";
  try { waits(await call({ ...marked(ask), actor: "person" })); } finally { Reflect.deleteProperty(process.env, "MENTURA_ACTOR"); }
});
test("the MCP server is held", async () => {
  const { route, next, live } = fresh(), was = live();
  const r = await handle({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "mentura_write", arguments: { venture: "v", route, record: next, agent_id: "marketing-and-sales-agent", ...words } } });
  assert.match(JSON.stringify(r), /written as a draft for a person to accept/);
  assert.deepEqual(live(), was);
});
test("the HTTP API is held", async () => {
  const { route, next, waits } = fresh();
  const [, r] = await api("PUT", `/ventures/v/${route}`, next, { "x-mentura-actor": "marketing-and-sales-agent", "x-mentura-via": "program", "user-agent": "program" });
  waits(r as Answer);
});
test("the agent filesystem is held", async () => {
  const { route, next, live } = fresh(), was = live();
  const r = await writeFile({ venture: "v", workspace: ws, actor_id: "marketing-and-sales-agent", ...words } as Parameters<typeof writeFile>[0], route, JSON.stringify(next));
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.deepEqual(live(), was);
});
test("the CLI is held", () => {
  const { route, next, live } = fresh(), was = live(), file = join(ws, "next.json");
  writeFileSync(file, JSON.stringify(next));
  const r = spawnSync(process.execPath, [join(src, "interfaces/cli/mentura.ts"), route, "write", "--venture", "v", "--input", file, "--via", "program"], { encoding: "utf8", env: { ...process.env, MENTURA_ACTOR: "agent", MENTURA_SESSION: "run:3.4.4/3.4.4.1.N1" } });
  assert.match(r.stdout + r.stderr, /written as a draft for a person to accept/);
  assert.deepEqual(live(), was);
});
test("only the runner puts the mark on a call", () => {
  const files = (at: string): string[] => readdirSync(at, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(at, e.name)) : /\.ts$/.test(e.name) ? [join(at, e.name)] : []);
  const using = files(src).filter((f) => !f.endsWith("-test.ts") && /\basProgramRun\b/.test(readFileSync(f, "utf8"))).map((f) => relative(src, f)).sort();
  assert.deepEqual(using, ["core/effect/program-run.ts", "engine/program/folder-keeper.ts"]);
});
