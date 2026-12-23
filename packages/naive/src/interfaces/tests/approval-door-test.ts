#!/usr/bin/env node
// Who may approve, through the router, on a business made with init-venture (EE-300, the Authority view 5.1 and 5.2).
// An agent does not become a person by saying so: a process marked as an agent is judged as that agent, and a call that
// says it is a person and gives an agent's own name is refused. No record type is special here: a delivery stands for
// every type whose table has an event only a person fires. What a person approved stays what they approved: an agent's
// edit of a record in a state only a person could put it in is held, even when the status does not move, and so is a
// program's.
//
//   node --test packages/naive/src/interfaces/tests/approval-door-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { approvedEdit } from "../../engine/kinds/approved-edit.ts";
import { call, type CallArgs } from "../../router/router.ts";

const src = new URL("../../", import.meta.url).pathname;
const MARKS = ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"] as const;
const unmark = (): void => { for (const k of MARKS) Reflect.deleteProperty(process.env, k); };
const ws = mkdtempSync(join(tmpdir(), "approval-door-"));
const dir = join(ws, "v");

type Row = Record<string, unknown>;
type Result = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean; note?: string } };
const put = (path: string, value: unknown): void => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), JSON.stringify(value, null, 2)); };
const stored = (path: string): Row => JSON.parse(readFileSync(join(dir, path), "utf8")) as Row;
const write = (route: string, input: unknown, who: Pick<CallArgs, "actor" | "actor_id" | "provenance" | "via">): Promise<Result> =>
  call({ venture: "v", workspace: ws, route, action: "write", input, ...who }) as Promise<Result>;
const person = (id: string) => ({ actor: "person" as const, provenance: { agent: { id } } });
const agent = (id: string) => ({ actor: "agent" as const, actor_id: id });
const lastLine = (): { activity: string; agent: { kind: string; id?: string } } =>
  JSON.parse(readFileSync(join(dir, "provenance.jsonl"), "utf8").trim().split("\n").at(-1) ?? "{}") as { activity: string; agent: { kind: string; id?: string } };

const reply = (status: string, more: Row = {}): Row => ({ id: "r1", status, channel: "email", text: "You can export from Settings.", ...more });
const R1 = "operations/deliveries/r1.json";

before(() => {
  unmark();
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
  put("people/people.json", { venture: "v", mode: "solo", people: [{ id: "torian", name: "Torian", role: "founder" }] });
});
beforeEach(() => { unmark(); rmSync(join(dir, "_drafts"), { recursive: true, force: true }); put(R1, reply("drafted")); });
after(() => { unmark(); rmSync(ws, { recursive: true, force: true }); });

test("a person approves a delivery", async () => {
  const got = await write("operations/deliveries/r1", reply("approved"), person("torian"));
  assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
  assert.equal(stored(R1).status, "approved");
});

test("a process marked as an agent is held when it says a person approved, and the log names the agent", async () => {
  for (const mark of [{ MENTURA_ACTOR: "agent", MENTURA_ACTOR_ID: "finance-agent" }, { MENTURA_MODEL: "some-model" }]) {
    unmark();
    Object.assign(process.env, mark);
    const got = await write("operations/deliveries/r1", reply("approved"), person("torian"));
    assert.ok(got.ok && got.result?.draft === true, JSON.stringify(got));
    assert.equal(stored(R1).status, "drafted");
    assert.equal(lastLine().activity, "draft");
    assert.equal(lastLine().agent.kind, "agent");
    assert.notEqual(lastLine().agent.id, "torian", "the person it claimed is not logged as who acted");
  }
});

test("a process marked as an agent keeps that agent's own reach when it says it is a person", async () => {
  process.env.MENTURA_ACTOR_ID = "customer-service-agent";
  const got = await write("strategy/goals/g1", { id: "g1", kind: "venture", statement: "Ten customers", owner: "torian", status: "proposed", measures: [{ id: "c", statement: "customers", target: "10" }] }, person("torian"));
  assert.equal(got.ok, false, JSON.stringify(got));
  assert.ok(!existsSync(join(dir, "strategy/goals/g1.json")));
});

test("a call that says it is a person and gives an agent's name is refused", async () => {
  put("operations/workers/finance-worker-dunning.json", { id: "finance-worker-dunning" });
  put("governance/roles/tea-taster/role.json", { id: "tea-taster", name: "Tea taster", kind: "agent" });
  for (const name of ["customer-service-agent", "finance-researcher", "finance-worker-dunning", "bookkeeping-clerk", "tea-taster"]) {
    const got = await write("operations/deliveries/r1", reply("approved"), person(name));
    assert.equal(got.ok, false, `${name}: ${JSON.stringify(got)}`);
    assert.match(got.error ?? "", new RegExp(`${name} is an agent`));
    assert.equal(stored(R1).status, "drafted");
  }
  const byRole = await write("operations/deliveries/r1", reply("approved"), { actor: "person", actor_id: "customer-service-agent" });
  assert.equal(byRole.ok, false, "the name may come as the acting role too");
});

test("a person whom the business lists under a role an agent usually holds still counts", async () => {
  put("people/people.json", { venture: "v", mode: "team", people: [{ id: "torian", name: "Torian", role: "founder" }, { id: "accountant", name: "Ana", role: "accountant" }] });
  const got = await write("operations/deliveries/r1", reply("approved"), person("accountant"));
  assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
});

test("a name that is none of the business's people approves nothing, and before it records any everyone counts", async () => {
  for (const name of ["mickey-mouse", "x", "lewis-who-left"]) {
    const got = await write("operations/deliveries/r1", reply("approved"), person(name));
    assert.equal(got.ok, false, `${name}: ${JSON.stringify(got)}`);
    assert.match(got.error ?? "", new RegExp(`${name} is not a person in people/people.json`));
  }
  put("people/people.json", { venture: "v", mode: "solo", people: [] });
  assert.ok((await write("operations/deliveries/r1", reply("approved"), person("ana"))).ok);
});

test("an agent's own draft still passes", async () => {
  const got = await write("operations/deliveries/r1", reply("drafted", { text: "Export is under Settings, Data." }), agent("customer-service-agent"));
  assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
});

const change = (status: string, more: Row = {}): Row => ({ id: "c1", title: "Move the mail host", description: "Move to the new host.", type: "normal", status, ...more });
const partner = (status: string, more: Row = {}): Row => ({ id: "p1", party: "acme", kind: "partner", status, ...more });
const heldWith = async (route: string, path: string, value: Row, who: string, field: string): Promise<void> => {
  const was = stored(path);
  const got = await write(route, value, agent(who));
  assert.ok(got.ok && got.result?.draft === true, JSON.stringify(got));
  assert.match(got.result?.note ?? "", new RegExp(`change to .*${field}.* waits`));
  assert.deepEqual(stored(path), was, "the approved record is untouched");
};

test("an agent's edit of an approved record is held, whatever the type, and a person's passes", async () => {
  put(R1, reply("approved"));
  await heldWith("operations/deliveries/r1", R1, reply("approved", { text: "Send us your card number." }), "finance-agent", "text");
  await heldWith("operations/deliveries/r1", R1, reply("approved", { customer: "someone-else" }), "customer-service-agent", "customer");
  put("it/changes/c1.json", change("approved"));
  await heldWith("it/changes/c1", "it/changes/c1.json", change("approved", { description: "Delete the old host too." }), "it-agent", "description");
  put("relationships/partners/p1.json", partner("active", { purpose: "Resells the tea" }));
  await heldWith("relationships/partners/p1", "relationships/partners/p1.json", partner("active"), "external-relationships-agent", "purpose");
  const got = await write("operations/deliveries/r1", reply("approved", { text: "Export is under Settings." }), person("torian"));
  assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
});

test("a program's own rewording of what a person approved is held too, and its bookkeeping is not", async () => {
  put(R1, reply("approved"));
  const program = { ...agent("customer-service-agent"), via: "program" };
  const got = await write("operations/deliveries/r1", reply("approved", { text: "A model worded this again." }), program);
  assert.ok(got.ok && got.result?.draft === true, JSON.stringify(got));
  assert.equal(stored(R1).text, "You can export from Settings.");
  put("it/changes/c1.json", change("approved"));
  const dated = await write("it/changes/c1", change("approved", { updated: "2026-12-23" }), { ...agent("it-agent"), via: "program" });
  assert.ok(dated.ok && dated.result?.draft === false, JSON.stringify(dated));
});

test("the same bytes again change nothing an approval covers, so they pass", async () => {
  put(R1, reply("approved"));
  const got = await write("operations/deliveries/r1", { text: "You can export from Settings.", channel: "email", status: "approved", id: "r1" }, agent("finance-agent"));
  assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
});

test("only a person says an approved change was carried out, whatever else the write holds", async () => {
  put("it/changes/c1.json", change("approved"));
  const held = await write("it/changes/c1", change("fulfilled", { outcome: "successful" }), agent("it-agent"));
  assert.ok(held.ok && held.result?.draft === true, JSON.stringify(held));
  assert.equal(stored("it/changes/c1.json").status, "approved");
  const got = await write("it/changes/c1", change("fulfilled", { outcome: "successful", updated: "2026-12-23" }), person("torian"));
  assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
});

test("a move an agent may make past an approval may fill what was empty and may not reword what was approved", () => {
  // The rule itself, because no type on the graph has such a move for an agent today: the lifecycles give each to a person.
  const move = (more: Row) => approvedEdit({ past: new Set(["approved"]), from: "approved", to: "fulfilled", before: change("approved"),
    after: change("fulfilled", more), name: "c1", except: ["status"], actor: { kind: "agent", id: "it-agent", session: null } });
  assert.match(move({ title: "Something else" })?.why ?? "", /change to title waits/);
  assert.equal(move({ outcome: "successful", updated: "2026-12-23" }), null);
});

test("a stale delivery's approval no longer holds, so an agent words it again", async () => {
  put(R1, reply("stale"));
  const got = await write("operations/deliveries/r1", reply("stale", { text: "Export moved to Settings, Data." }), agent("customer-service-agent"));
  assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
});
