// Tests the tool lock (EE-487): the three states of a required tool, the element's answer, who it binds, and every
// place the prerequisites lock is asked: due, the loop's plan, naive blocked, naive agent run, the workflow runner and
// a worker's write through the router. The cases are the conditions of docs/master/B14-operators/capability-need.md
// and the bug paths of its model, models/tool-lock/ToolLock.tla.
//
//   node packages/naive/src/interfaces/tool-lock-test.ts
//
// No shipped element names a role yet, so the business end to end gives one program a mechanism in the facts this
// process reads, and nothing on disk is changed.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mechanismRole } from "../../importers/generate-programs.ts";
import { elementId } from "../core/element-id.ts";
import { runSync } from "../core/effect/run.ts";
import { hole, proposed } from "../functions/metamodel/element.ts";
import { actorOf } from "../platform/graph/admit.ts";
import { owed } from "../records/record-type.ts";
import { Goal } from "../records/types/goal.record.ts";
import { prerequisiteOfWriteEffect } from "../router/gate-hooks.ts";
import { programFacts } from "../engine/agents/function-spec.ts";
import { runCli } from "../engine/agents/run.ts";
import { dueFor } from "../engine/due.ts";
import { connectionRefusal } from "../engine/kinds/connection.ts";
import { permissionAdmission } from "../engine/kinds/permission.ts";
import { plan } from "../engine/loop.ts";
import { blockedList, toolLockedWriteEffect } from "../engine/prerequisites.ts";
import type { ProgramFact } from "../engine/program/facts.ts";
import { factOf } from "../engine/program/facts.ts";
import { activity, process as programOf, unchecked, unwritten } from "../engine/program/program.ts";
import type { ConnectionFacts, RoleTools } from "../engine/role-tools.ts";
import { notJudged, toolLock, toolLocksOf, toolStandings, workerRefusal } from "../engine/tool-lock.ts";
import type { ToolLock } from "../engine/tool-lock.ts";
import { runWorkflow } from "../engine/workflow-run.ts";

// The shipped workflow files are gone (row D2), so the workflow runner reads frozen copies.
process.env.NAIVE_WORKFLOWS_DIR = new URL("../../test/fixtures/workflows/", import.meta.url).pathname;

const results: [string, boolean][] = [];
const test = async (name: string, body: () => void | Promise<void>): Promise<void> => {
  try { await body(); results.push([name, true]); } catch (e) { results.push([name, false]); console.log(`     ${name}: ${e instanceof Error ? e.message.split("\n").slice(0, 6).join(" | ") : String(e)}`); }
};

// ---- The answer, over facts given as plain data.

const MAIL = "messaging-delivery", BOOKS = "money-and-books";
const needs = (...clusters: string[]): RoleTools => ({ required: clusters.map((cluster) => ({ cluster })), preferred: [] });
const conn = (id: string, status: string, cluster = MAIL): ConnectionFacts => ({ id, cluster, status });
const stand = (tools: RoleTools, connections: ConnectionFacts[], configured: string[] | null = null) => toolStandings("mailer", tools, connections, configured);
const lockOf = (tools: RoleTools, connections: ConnectionFacts[], configured: string[] | null = null): ToolLock => toolLock("mailer", stand(tools, connections, configured));
const whyOf = (l: ToolLock): string => ("why" in l ? l.why : "");

await test("TN-1: a connected connection in reach binds the tool, and a failing one beside it does not degrade it", () => {
  assert.deepEqual(stand(needs(MAIL), [conn("a", "failing"), conn("b", "connected")]).map((s) => [s.cluster, s.state, s.connections, s.why]), [[MAIL, "bound", ["b"], null]]);
  assert.deepEqual(stand(needs(MAIL), [conn("b", "connected")], ["b"]).map((s) => s.state), ["bound"]);
});

await test("TN-2: only failing connections in reach degrade the tool, and the element is degraded and not locked", () => {
  assert.deepEqual(stand(needs(MAIL), [conn("a", "failing"), conn("c", "declared")]).map((s) => [s.state, s.connections]), [["degraded", ["a"]]]);
  const l = lockOf(needs(MAIL), [conn("a", "failing")]);
  assert.equal(l.state, "degraded");
  assert.match(whyOf(l), /mailer.*messaging-delivery.*\ba\b.*failing/);
});

await test("TN-2: a failing connection in reach degrades the tool when the connected one is outside the role's tooling", () => {
  assert.deepEqual(stand(needs(MAIL), [conn("a", "failing"), conn("b", "connected")], ["a"]).map((s) => s.state), ["degraded"]);
});

await test("TN-3: no connection of the cluster locks the element, and the reason names the role, the cluster and the case", () => {
  const l = lockOf(needs(MAIL), [conn("ledger", "connected", BOOKS)]);
  assert.equal(l.state, "locked");
  assert.match(whyOf(l), /mailer requires capability cluster messaging-delivery, and this business has no connection of it/);
});

await test("TN-3: a connection that is declared or revoked locks the element, and the reason names it", () => {
  for (const status of ["declared", "revoked"]) {
    const l = lockOf(needs(MAIL), [conn("postmark", status)]);
    assert.equal(l.state, "locked", status);
    assert.match(whyOf(l), /postmark is not connected/);
  }
});

await test("TN-3: a connected or a failing connection outside the role's tooling locks the element, and the reason says so", () => {
  for (const status of ["connected", "failing"]) {
    const l = lockOf(needs(MAIL), [conn("postmark", status)], []);
    assert.equal(l.state, "locked", status);
    assert.match(whyOf(l), /postmark is not in its permission record's tooling/, status);
  }
});

await test("TN-3: an unmet tool locks the element whatever the others are, and the lock names every tool that is not bound", () => {
  const l = lockOf(needs(MAIL, BOOKS), [conn("a", "failing")]);
  assert.equal(l.state, "locked");
  assert.deepEqual(l.state === "locked" ? l.tools.map((s) => [s.cluster, s.state]) : [], [[MAIL, "degraded"], [BOOKS, "unmet"]]);
  assert.match(whyOf(l), /money-and-books/);
});

await test("TN-3: a required tool kind is never answered, because a connection names a cluster", () => {
  const l = toolLock("mailer", toolStandings("mailer", { required: [{ tool_kind: "tool-with-a-read-api" }], preferred: [] }, [conn("a", "connected")], null));
  assert.equal(l.state, "locked");
  assert.match(whyOf(l), /tool kind tool-with-a-read-api/);
});

await test("TN-4: an unfilled preferred tool never locks and is not listed", () => {
  const tools: RoleTools = { required: [{ cluster: MAIL }], preferred: [{ cluster: BOOKS }] };
  assert.deepEqual(stand(tools, [conn("a", "connected")]).map((s) => s.cluster), [MAIL]);
  assert.deepEqual(lockOf(tools, [conn("a", "connected")]), { state: "open", role: "mailer" });
  assert.deepEqual(lockOf({ required: [], preferred: [{ cluster: BOOKS }] }, []), { state: "open", role: "mailer" });
});

await test("TN-5: a worker is refused on a locked element and on no other", () => {
  assert.match(String(workerRefusal("strategy/1.1.1", lockOf(needs(MAIL), []))), /strategy\/1\.1\.1 is locked.*messaging-delivery.*person/);
  assert.equal(workerRefusal("k", lockOf(needs(MAIL), [conn("a", "failing")])), null);
  assert.equal(workerRefusal("k", lockOf(needs(MAIL), [conn("a", "connected")])), null);
  assert.equal(workerRefusal("k", notJudged("k")), null);
  assert.equal(workerRefusal("k", undefined), null);
});

await test("TN-9: an agent may not connect a tool nor widen a role's tooling, so no agent opens the lock", () => {
  const c = { id: "postmark", cluster: MAIL };
  assert.match(String(connectionRefusal({ stored: { ...c, status: "declared" }, input: { ...c, status: "connected" }, person: false })), /only a person connects/);
  const p = { role: "mailer", status: "active", writes: [], tooling: { connections: [] as string[] } };
  const wider = { ...p, tooling: { connections: ["postmark"] } };
  assert.equal(permissionAdmission(p, wider, actorOf("agent", "mailer")).then, "refuse");
  assert.notEqual(permissionAdmission({ ...p, status: "widening" }, wider, actorOf("agent", "mailer")).then, "pass");
});

// ---- The role an element's mechanism names.

await test("TN-10: a hole, a proposal, a record type, a role no library has and an outside mechanism name no role", () => {
  const roles = new Set(["strategy-lead"]);
  const lead = { role: owed("strategy-lead", "role", "no role has a handle"), place: "inside" as const };
  assert.equal(mechanismRole(lead, roles), "strategy-lead");
  assert.equal(mechanismRole({ _tag: "Verified", value: lead, method: "person" }, roles), "strategy-lead");
  assert.equal(mechanismRole(hole("not derived yet"), roles), null);
  assert.equal(mechanismRole(proposed(lead, "definition cue"), roles), null);
  assert.equal(mechanismRole({ ...lead, place: "outside" }, roles), null);
  assert.equal(mechanismRole({ role: owed("the board", "role", "a phrase of APQC's definition, not a role"), place: "inside" }, roles), null);
  assert.equal(mechanismRole({ role: owed("strategy-lead", "control", "not a role"), place: "inside" }, roles), null);
  assert.equal(mechanismRole({ role: Goal, place: "inside" }, roles), null);
});

await test("TN-10: a program's facts carry the role its element's mechanism names, and nothing when it names none", () => {
  const program = programOf({ id: elementId("1.1.2"), level: 3 }, { title: "Survey", activities: { "1.1.2.1": activity({ title: "Look", entry: unwritten, exit: unchecked, tasks: {} }) } });
  const names = { routeOf: () => "r", placeOf: () => "p", keyOf: () => "k" };
  assert.equal(factOf(program, "strategy", { ...names, roleOf: () => "strategy-lead" }).mechanism, "strategy-lead");
  assert.equal("mechanism" in factOf(program, "strategy", { ...names, roleOf: () => null }), false);
  assert.equal("mechanism" in factOf(program, "strategy", names), false);
});

// ---- One business end to end. strategy/1.1.1 waits on no prerequisite, and its element is given the role
// assets-agent, whose one required tool is the money-and-books cluster its function relies on.

const KEY = "strategy/1.1.1", AT = "2026-12-21T00:00:00.000Z";
const ws = mkdtempSync(join(tmpdir(), "naive-tool-lock-"));
const dir = join(ws, "ventures", "acme");
const write = (rel: string, body: unknown): void => { mkdirSync(join(dir, rel, ".."), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(body, null, 2)}\n`); };
const connect = (status: string | null): void => { if (status === null) rmSync(join(dir, "it/connections"), { recursive: true, force: true }); else write("it/connections/ledger.json", { id: "ledger", cluster: BOOKS, status }); };
write("venture.json", { id: "acme", name: "Acme", type: "software-startup", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments: ["strategy"] });
const fact = programFacts().programs.find((p) => p.key === KEY) as { mechanism?: string };
const answer = (key = KEY): ToolLock | undefined => runSync(toolLocksOf(dir, [key])).get(key);
const files = (at: string): string[] => readdirSync(at).toSorted().flatMap((n) => { const p = join(at, n); return statSync(p).isDirectory() ? files(p) : [`${p} ${readFileSync(p, "utf8")}`]; });
const thrown = async (f: () => Promise<unknown>): Promise<string> => { try { await f(); return ""; } catch (e) { return e instanceof Error ? e.message : String(e); } };

await test("TN-10: an element whose mechanism is a hole is not judged, with no tool connected, and nothing holds it", async () => {
  const l = answer();
  assert.equal(l?.state, "not-judged");
  assert.match(l ? whyOf(l) : "", /strategy\/1\.1\.1.*names no role/);
  assert.equal(answer("strategy/nowhere"), undefined);
  assert.equal(runSync(dueFor(dir, AT)).find((e) => e.workflow === KEY)?.tools, undefined);
  assert.equal(runSync(prerequisiteOfWriteEffect({ dir, r: { route: "validation/research-syntheses/[id]" }, route: "validation/research-syntheses/test-first" })), null);
  const rows = runSync(blockedList(dir));
  assert.equal(rows.length > 0 && rows.every((r) => r.tools?.state === "not-judged"), true);
});

fact.mechanism = "assets-agent";

await test("TN-3: the answer is read from the role's tools, its permission record and the business's connections", () => {
  connect(null);
  assert.equal(answer()?.state, "locked");
  connect("connected");
  assert.deepEqual(answer(), { state: "open", role: "assets-agent" });
  connect("failing");
  assert.equal(answer()?.state, "degraded");
  connect("connected");
  write("it/permissions/assets-agent.json", { role: "assets-agent", status: "active", writes: [], tooling: { connections: [] } });
  assert.equal(answer()?.state, "locked");
  rmSync(join(dir, "it/permissions"), { recursive: true });
  assert.equal(answer()?.state, "open");
});

await test("TN-3: an old workflow key is read as the program it became, and a role no library has is not judged", () => {
  connect(null);
  assert.equal(answer("strategy/intake")?.state, "locked");
  const other = [{ ...fact, key: KEY, mechanism: "nobody" }] as unknown as ProgramFact[];
  assert.equal(runSync(toolLocksOf(dir, [KEY], other)).get(KEY)?.state, "not-judged");
});

await test("TN-8: asked twice the answer is the same, and nothing is written", () => {
  connect(null);
  const before = files(dir), first = answer();
  assert.equal(first?.state, "locked");
  assert.deepEqual(answer(), first);
  assert.deepEqual(files(dir), before);
});

const auto = { mode: "auto" as const, set_by: { person: "Torian", at: AT } };
const planned = () => { const e = runSync(dueFor(dir, AT)).filter((x) => x.workflow === KEY); return { entry: e[0], step: plan(e, { ...auto, workflows: { [KEY]: "auto" } }, new Map(), true)[0] }; };

await test("TN-5: due shows the lock and keeps the program due, because a person may do it, and the loop starts no worker on it", () => {
  connect(null);
  const { entry, step } = planned();
  assert.equal(entry?.status, "due");
  assert.equal(entry?.tools?.state, "locked");
  assert.match(entry?.why ?? "", /money-and-books/);
  assert.equal(step?.action, "blocked");
  assert.match(step?.why ?? "", /assets-agent requires capability cluster money-and-books/);
});

await test("TN-2: due marks a degraded program with the failing connection, and the loop starts it", () => {
  connect("failing");
  const { entry, step } = planned();
  assert.equal(entry?.status, "due");
  assert.equal(entry?.tools?.state, "degraded");
  assert.match(entry?.why ?? "", /ledger/);
  assert.equal(step?.action, "start");
});

await test("TN-1: a program whose tools are bound carries nothing, and the loop starts it", () => {
  connect("connected");
  const { entry, step } = planned();
  assert.equal(entry !== undefined && "tools" in entry, false);
  assert.equal(step?.action, "start");
});

await test("TN-3: naive blocked lists the lock beside the prerequisites, which stay met", () => {
  connect(null);
  const row = runSync(blockedList(dir)).find((r) => r.workflow === KEY);
  assert.equal(row?.met, true);
  assert.equal(row?.tools?.state, "locked");
});

await test("TN-5: naive agent run and the workflow runner refuse a worker on a locked program", async () => {
  connect(null);
  const args = ["strategy-agent", "Run it", "--venture", dir, "--workflow", KEY, "--print"];
  assert.match(await thrown(() => runCli(args)), /strategy\/1\.1\.1 is locked.*money-and-books/);
  assert.match(await thrown(() => runWorkflow(dir, "strategy/intake", { harness: "true", log: () => {} })), /is locked.*money-and-books/);
});

const ask = (over: { actor?: string; acting?: boolean; projector?: boolean; route?: string; table?: string } = {}) =>
  runSync(prerequisiteOfWriteEffect({ dir, r: { route: over.table ?? "validation/research-syntheses/[id]" }, route: over.route ?? "validation/research-syntheses/test-first", ...over }));

// No process Naive ships waits for a test plan as a whole (EE-700), so this business says for itself that 1.1.2 does.
write("naive.config.json", { prerequisites: { set_by: { person: "Torian", at: AT }, workflows: { "strategy/1.1.2": { records: ["strategy/pre-registration"] } } } });

await test("TN-5: a worker's write to a route only locked programs write is refused, naming the program, the tool and who opens it", () => {
  connect(null);
  const refusal = ask({ actor: "agent" })?.refusal;
  assert.equal(refusal?.gate_rule, "tool-lock");
  assert.match(refusal?.error ?? "", /strategy\/1\.1\.1.*money-and-books.*person/s);
  assert.equal(ask({ actor: "person", acting: true })?.refusal?.gate_rule, "tool-lock");
  assert.deepEqual(runSync(toolLockedWriteEffect(dir, { route: "validation/research-syntheses/test-first", table: "validation/research-syntheses/[id]" }))?.workflows, [KEY]);
});

await test("TN-5: the lock binds no person, no projection, no decision and no handoff, and a degraded or bound tool holds no write", () => {
  connect(null);
  assert.equal(ask({ actor: "agent" })?.refusal?.gate_rule, "tool-lock");
  assert.equal(ask({ actor: "person" }), null);
  assert.equal(ask({ projector: true }), null);
  assert.equal(ask({ route: "decisions/connect-books", table: "decisions/[id]" }), null);
  assert.equal(ask({ route: "operations/handoff/h1", table: "operations/handoff/[id]" }), null);
  for (const status of ["failing", "connected"]) { connect(status); assert.equal(ask(), null, status); }
});

await test("TN-5: a write is open once one program that writes the route has its ground and is not locked", () => {
  connect(null);
  assert.equal(ask({ actor: "agent" })?.refusal?.gate_rule, "tool-lock");
  write("naive.config.json", { prerequisites: { set_by: { person: "Torian", at: AT }, workflows: { "strategy/1.1.2": { records: ["strategy/pre-registration"], off: ["record strategy/pre-registration"] } } } });
  assert.equal(ask({ actor: "agent" }), null);
});

rmSync(ws, { recursive: true, force: true });
for (const [name, ok] of results) console.log(`${ok ? "ok  " : "FAIL"} ${name}`);
const failed = results.filter(([, ok]) => !ok).length;
console.log(`${results.length - failed} pass, ${failed} fail`);
if (failed > 0) process.exitCode = 1;
