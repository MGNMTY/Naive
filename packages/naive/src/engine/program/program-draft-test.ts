// The one write past a decision class (docs/master/B12-authority-and-threat-model/program-drafts.md), in program runs
// through the real router. A work order spends money, so an agent's work order waits in _drafts/. A program's own run
// works on one live while it is proposed and nobody has acted on it, and every other case is still held:
//   held   the program moves it past proposed, or a person acted on it: an edit, a file changed by hand, a draft that
//          was put to a person, a record deleted and written again, a record with no line in the log
//   held   anything else holds the write too: the business's own gate rule, an open decision, a type with no lifecycle or
//          with no proposed stage
//   node packages/naive/src/engine/program/program-draft-test.ts

import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { Effect, Layer, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { entries, recordEffect } from "../../core/provenance.ts";
import { VentureFs, nodeFs, type VentureFsShape } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { VentureLayer } from "../../core/effect/runtime.ts";
import { theRouter, useRouter, type RouterAnswer, type RouterArgs } from "../../core/effect/router-port.ts";
import { Campaign } from "../../records/types/campaign.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { MarketingMessage } from "../../records/types/marketing-message.record.ts";
import { Recall } from "../../records/types/recall.record.ts";
import { WorkOrder } from "../../records/types/work-order.record.ts";
import { heldFromProgram } from "../gate-program.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, process as programOf, task, type Program, type Rec, type Task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "./run.ts";

for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON", "MENTURA_SESSION"]) Reflect.deleteProperty(process.env, k);
// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const ORDERS = placeOf(WorkOrder), always = { says: "always", reads: [], holds: () => true };
const order = { id: "wo-1", kind: "corrective", summary: "Mend the door", status: "draft" };
const dirs: string[] = [];
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); });

/** A program of one activity over work orders, whose tasks are the ones given. Its exit holds once one is there. */
const one = (id: string, tasks: Record<string, Task>, place = ORDERS): Program => programOf({ id, level: 3 }, {
  maxTries: 1,
  activities: { [`${id}.1`]: activity({ title: "Work", entry: always, exit: every(place, "is there", () => null), tasks }) },
});
/** Drafts the work order. */
const drafts = (id = "10.2.3", value: Record<string, unknown> = order) => one(id, { [`${id}.1.N1`]: task.code.compute({ title: "Draft it", act: create(WorkOrder), reads: [], compute: () => [{ id: String(value["id"]), value }] }) });
/** Changes the priority of every work order there is, from another program. */
const changes = (id: string, set: Record<string, unknown> = { priority: "high" }) => one(id, { [`${id}.1.N1`]: task.code.compute({
  title: "Change it", act: modify(WorkOrder, ["priority", "status"]), reads: [WorkOrder], compute: (f) => (f.records.get(ORDERS) ?? []).map((r: Rec) => ({ id: r.id, value: { ...r.value, ...set } })),
}) });

const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-program-draft-"));
  dirs.push(dir);
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), typeof v === "string" ? v : `${JSON.stringify(v, null, 2)}\n`); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const read = (rel: string): Record<string, unknown> | null => (existsSync(join(dir, rel)) ? JSON.parse(readFileSync(join(dir, rel), "utf8")) as Record<string, unknown> : null);
  return {
    dir, put, read,
    run: async (program: Program, answer?: (_t: RunTrace) => WaitAnswer, fs: Partial<VentureFsShape> = {}) => {
      const rt = ManagedRuntime.make(programLayer(program, dir, { fs: Layer.succeed(VentureFs, { ...nodeFs, ...fs }) }, layerMemory));
      try {
        const first = await rt.runPromise(runProgram(program, dir, {}));
        return answer ? await rt.runPromise(runProgram(program, dir, { answer: answer(first) })) : first;
      } finally { await rt.dispose(); }
    },
    /** One call at the door as someone who is not a program's run. */
    door: (route: string, input: unknown, as: Partial<RouterArgs> = {}, fs: Partial<VentureFsShape> = {}): Promise<RouterAnswer> =>
      runPromise(theRouter()!({ venture: `./${basename(dir)}`, workspace: dirname(dir), route, action: "write", input, actor: "agent", ...as }).pipe(Effect.provide(VentureLayer(dir, { fs: Layer.succeed(VentureFs, { ...nodeFs, ...fs }) })))),
    /** One line of the log a person left about a file, written outside the door. */
    logged: (entity: string) => runPromise(recordEffect(dir, { entity, activity: "approve", agent: { kind: "person", via: "cli", id: "ana" }, content: "{}" }).pipe(Effect.provide(VentureLayer(dir)))),
    order: () => read(`${ORDERS}/wo-1.json`),
    waiting: () => (existsSync(join(dir, "_drafts")) ? readdirSync(join(dir, "_drafts")).filter((f) => f.endsWith(".draft")) : []),
  };
};
type Business = ReturnType<typeof business>;
const note = (t: RunTrace, id: string) => t.lines.filter((l) => l.op === "write" && l.task === `${id}.1.N1`).map((l) => l.note).join("; ");
const said = (b: Business, t: RunTrace, id: string) => `${note(t, id)} ${JSON.stringify(b.order())} ${b.waiting().join()}`;
/** The change of a later program is held: the record is as it was, and the change waits for a person. */
const stillHeld = async (b: Business, id = "10.2.4") => {
  const was = b.order(), t = await b.run(changes(id));
  assert.match(note(t, id), /held as a draft/, said(b, t, id));
  assert.deepEqual(b.order(), was);
  assert.deepEqual(b.waiting(), ["assets__work-orders__wo-1.json.draft"]);
};

const approves = one("10.2.3", {
  "10.2.3.1.N1": task.code.compute({ title: "Draft it", act: create(WorkOrder), reads: [], compute: () => [{ id: "wo-1", value: order }] }),
  "10.2.3.1.N2": task.person({ title: "Approve it", act: modify(WorkOrder, ["status"]), reads: [WorkOrder], asks: { id: "spend", text: "Do this work?" }, confirm: { status: "approved" } }),
});
/** One process that drives the run above over its journal on disk, as a business's own does. */
const driven = async (dir: string, answer?: WaitAnswer) => {
  const rt = ManagedRuntime.make(programLayer(approves, dir));
  try { return await rt.runPromise(runProgram(approves, dir, answer ? { answer } : {})); } finally { await rt.dispose(); }
};
// This file run again as that process, which goes at the second step of the person's yes: the first is written, and the
// second never answers.
const stops = process.env["PROGRAM_DRAFT_STOPS"];
if (stops) {
  const [dir, run, wait] = JSON.parse(stops) as [string, string, string], door = theRouter()!;
  useRouter((ask) => ask.actor === "person" && (ask.input as { status?: string }).status === "approved" ? Effect.sync(() => process.exit(9)) : door(ask));
  await driven(dir, { run, wait, answer: "confirm", by: "ana" });
}

test("a program drafts, another task of the run changes it, a person approves it, and a later program's write is held", async () => {
  const b = business();
  const program = one("10.2.3", {
    "10.2.3.1.N1": task.code.compute({ title: "Draft it", act: create(WorkOrder), reads: [], compute: () => [{ id: "wo-1", value: order }] }),
    "10.2.3.1.N2": task.code.compute({ title: "Set the priority", act: modify(WorkOrder, ["priority"]), reads: [WorkOrder], compute: (f) => (f.records.get(ORDERS) ?? []).map((r: Rec) => ({ id: r.id, value: { ...r.value, priority: "normal" } })) }),
    "10.2.3.1.N3": task.person({ title: "Approve it", act: modify(WorkOrder, ["status"]), reads: [WorkOrder], asks: { id: "spend", text: "Do this work?" }, confirm: { status: "approved" } }),
  });
  const done = await b.run(program, (waits) => {
    assert.deepEqual(b.order(), { ...order, priority: "normal" }, JSON.stringify(waits.lines));
    assert.deepEqual(b.waiting(), [], "nothing waits in _drafts/");
    return { run: waits.run!, wait: String(waits.waitsOn), answer: "confirm", by: "ana" };
  });
  assert.equal(done.outcome, "done", JSON.stringify(done.lines));
  assert.deepEqual(b.order(), { ...order, priority: "normal", status: "approved" });
  await stillHeld(b);
});

test("two programs may work on one proposed record", async () => {
  const b = business();
  await b.run(drafts());
  const t = await b.run(changes("10.2.4"));
  assert.deepEqual(b.order(), { ...order, priority: "high" }, said(b, t, "10.2.4"));
  assert.deepEqual(b.waiting(), []);
});

test("a person's own hand at a move a program had held: the yes goes through the record's own steps", async () => {
  const b = business();
  await b.run(drafts());
  const program = one("10.2.4", {
    "10.2.4.1.N1": task.code.compute({ title: "Put it forward", act: modify(WorkOrder, ["status"]), reads: [WorkOrder], compute: () => [{ id: "wo-1", value: { ...order, status: "submitted" } }] }),
    "10.2.4.1.N2": task.person({ title: "Approve it", act: modify(WorkOrder, ["status"]), reads: [WorkOrder], asks: { id: "spend", text: "Do this work?" }, confirm: { status: "approved" } }),
  });
  const done = await b.run(program, (waits) => {
    assert.equal(b.order()?.["status"], "draft", "the program's move past proposed is held");
    assert.equal(b.waiting().length, 1);
    return { run: waits.run!, wait: String(waits.waitsOn), answer: "confirm", by: "ana" };
  });
  assert.equal(done.outcome, "done", JSON.stringify(done.lines));
  assert.equal(b.order()?.["status"], "approved");
  assert.deepEqual(b.waiting(), []);
  assert.deepEqual(entries(b.dir).filter((e) => e.entity === `${ORDERS}/wo-1.json`).map((e) => e.agent?.kind), ["agent", "person", "person"], "each step past the draft is the person's");
});

test("held: a program that moves the record past proposed", async () => {
  const b = business();
  await b.run(drafts());
  const t = await b.run(changes("10.2.4", { status: "submitted" }));
  assert.match(note(t, "10.2.4"), /held as a draft/, said(b, t, "10.2.4"));
  assert.equal(b.order()?.["status"], "draft");
  assert.equal(b.waiting().length, 1);
});

test("held: a program whose first write is already past proposed", async () => {
  const b = business();
  await b.run(drafts("10.2.3", { ...order, status: "submitted" }));
  assert.equal(b.order(), null);
  assert.equal(b.waiting().length, 1);
});

test("held: a record a person edited and left proposed", async () => {
  const b = business();
  await b.run(drafts());
  const edit = await b.door(`${ORDERS}/wo-1`, { ...order, summary: "Mend the front door" }, { actor: "person" });
  assert.equal(edit.ok, true, edit.error);
  await stillHeld(b);
});

test("held: a record whose file was changed outside the door", async () => {
  const b = business();
  await b.run(drafts());
  b.put(`${ORDERS}/wo-1.json`, { ...order, summary: "Mend the front door" });
  await stillHeld(b);
});

test("held: a record nothing in the log says who wrote", async () => {
  const b = business();
  b.put(`${ORDERS}/wo-1.json`, order);
  await stillHeld(b);
});

test("held: a record whose visibility a person set", async () => {
  const b = business();
  await b.run(drafts());
  await b.logged(`${ORDERS}/wo-1.visibility.json`);
  await stillHeld(b);
});

test("held: a record that was deleted and is written again", async () => {
  const b = business();
  await b.run(drafts());
  rmSync(join(b.dir, `${ORDERS}/wo-1.json`));
  await b.run(drafts("10.2.4"));
  assert.equal(b.order(), null);
  assert.equal(b.waiting().length, 1);
});

test("held: a record with a draft already waiting for a person, and one whose draft a person cleared", async () => {
  const b = business();
  const agent = await b.door(`${ORDERS}/wo-1`, order, { actor_id: "assets-agent" });
  assert.equal((agent.result as { draft?: boolean }).draft, true);
  // The runner leaves a create alone when a draft of it is held, so another program's create of the same id is a no-op.
  await b.run(drafts());
  assert.equal(b.order(), null);
  rmSync(join(b.dir, "_drafts"), { recursive: true });
  await b.run(drafts("10.2.4"));
  assert.equal(b.order(), null, "a draft a person cleared is not written past them");
  assert.equal(b.waiting().length, 1);
});

test("held: the business's own gate rule and an open decision hold a program as they hold an agent", async () => {
  const ruled = business();
  ruled.put("naive.config.json", { gate: { rules: [{ id: "all-orders", routes: [`${ORDERS}/**`], actors: ["agent"], then: "draft", why: "Ana reads every order" }] } });
  await ruled.run(drafts());
  assert.equal(ruled.order(), null);
  assert.equal(ruled.waiting().length, 1);
  const asked = business();
  asked.put(`${ORDERS}/decisions/wo-1.decision.json`, { id: "wo-1", question: "Do we mend it or replace it?", decides: { path: `${ORDERS}/wo-1.json` }, parent: "venture", boundary: "fail-closed", status: "open", answer: null });
  await asked.run(drafts());
  assert.equal(asked.order(), null);
  assert.equal(asked.waiting().length, 1);
});

test("held: a type with no lifecycle, and one whose lifecycle has no proposed stage", async () => {
  const b = business();
  const words = { version: "0.1.0", id: "about-mission", kind: "body", text: "We mend doors the same day.", cites: [{ record: "venture.json", field: "name" }] };
  await b.run(one("3.3.2", { "3.3.2.1.N1": task.code.compute({ title: "Write it", act: create(MarketingMessage), reads: [], compute: () => [{ id: "about-mission", value: words }] }) }, placeOf(MarketingMessage)));
  assert.equal(b.read(`${placeOf(MarketingMessage)}/about-mission.json`), null);
  const recall = { id: "rc-1", product: "test-product", hazard: "The clasp can break", remedy: "refund", status: "open" };
  await b.run(one("6.4.2", { "6.4.2.1.N1": task.code.compute({ title: "File it", act: create(Recall), reads: [], compute: () => [{ id: "rc-1", value: recall }] }) }, placeOf(Recall)));
  assert.equal(b.read(`${placeOf(Recall)}/rc-1.json`), null);
  assert.equal(b.waiting().length, 2);
});

test("a record type whose draft state is called proposed is judged by its stage, not by a list of names", async () => {
  const b = business();
  const push = { id: "spring", name: "Spring push", kind: "launch", status: "proposed" };
  const t = await b.run(one("3.4.4", { "3.4.4.1.N1": task.code.compute({ title: "Plan it", act: create(Campaign), reads: [], compute: () => [{ id: "spring", value: push }] }) }, placeOf(Campaign)));
  assert.deepEqual(b.read(`${placeOf(Campaign)}/spring.json`), push, JSON.stringify(t.lines));
});

test("held: a write that also settles a goal, because only a person says where a goal stands", async () => {
  const b = business(), place = placeOf(Goal);
  const goal = { id: "g1", statement: "Run one studio that pays for itself", kind: "venture", status: "proposed" };
  const write = (id: string, value: Record<string, unknown>) => b.run(one(id, { [`${id}.1.N1`]: task.code.compute({ title: "Propose it", act: create(Goal), reads: [], compute: () => [{ id: String(value["id"]), value }] }) }, place));
  const t = await write("1.2.3", goal);
  assert.deepEqual(b.read(`${place}/g1.json`), goal, JSON.stringify(t.lines));
  await write("1.2.4", { ...goal, id: "g2", status_by: "ana" });
  assert.equal(b.read(`${place}/g2.json`), null);
  assert.equal(b.waiting().length, 1);
});

test("held: a record with an attribute mastered in another system, whole, so nothing reaches that system before a person says yes", async () => {
  const b = business(), shared = mkdtempSync(join(tmpdir(), "naive-program-shared-"));
  dirs.push(shared);
  const rule = (attribute: string, system_of_record: string) => ({ record: "work-order", attribute, phase: "*", product: "*", account: "*", actor: "*", owner: "founder", system_of_record });
  b.put("knowledge/sources.json", { sources: [{ id: "shared", connector: "filesystem", root: shared }], records: {}, rules: [rule("*", "venture"), rule("summary", "shared")] });
  await b.run(drafts());
  assert.equal(b.order(), null);
  assert.equal(b.waiting().length, 1);
  assert.deepEqual(readdirSync(shared), []);
});

/** A person acts once, right after the door first reads the log, which is after it judged the record and before it writes. */
const between = (b: Business, act: () => void | Promise<unknown>): Partial<VentureFsShape> => {
  let acted = false;
  return { readText: (path) => nodeFs.readText(path).pipe(Effect.tap(() => {
    if (acted || path !== join(b.dir, "provenance.jsonl")) return Effect.void;
    acted = true;
    return Effect.promise(async () => { await act(); });
  })) };
};

test("a person who acts while a program's write is being checked is never written over", async () => {
  const edited = business(), logged = business(), mended = { ...order, summary: "Mend the front door" };
  for (const [b, act, is] of [
    [edited, () => edited.put(`${ORDERS}/wo-1.json`, mended), mended],
    [logged, () => logged.logged(`${ORDERS}/wo-1.visibility.json`), order],
  ] as const) {
    await b.run(drafts());
    const t = await b.run(changes("10.2.4"), undefined, between(b, act));
    assert.match(note(t, "10.2.4"), /changed while this was being checked, so nothing was written/);
    assert.deepEqual(b.order(), is);
  }
});

test("a person's own write of such a record holds the record's lock while its bytes and its line land", async () => {
  const b = business(), locks = join(b.dir, ".naive/locks"), seen: boolean[][] = [];
  const stood = () => [existsSync(join(b.dir, `${ORDERS}/wo-1.json`)), existsSync(join(b.dir, "provenance.jsonl")) && entries(b.dir).some((e) => e.entity === `${ORDERS}/wo-1.json`)];
  const fs: Partial<VentureFsShape> = {
    createExclusive: (path) => nodeFs.createExclusive(path).pipe(Effect.tap(() => Effect.sync(() => { if (dirname(path) === locks) seen.push(stood()); }))),
    remove: (path) => { if (dirname(path) === locks) seen.push(stood()); return nodeFs.remove(path); },
  };
  const r = await b.door(`${ORDERS}/wo-1`, order, { actor: "person" }, fs);
  assert.equal(r.ok, true, r.error);
  assert.deepEqual(seen, [[false, false], [true, true]], "neither is there when the lock is taken, and both are when it is let go");
});

test("a run stopped between two steps of a person's yes goes on from the step they had reached", async () => {
  const b = business(), waits = await driven(b.dir);
  const gone = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { encoding: "utf8", env: { ...process.env, NODE_TEST_CONTEXT: undefined, PROGRAM_DRAFT_STOPS: JSON.stringify([b.dir, waits.run, waits.waitsOn]) } });
  assert.equal(gone.status, 9, gone.stdout + gone.stderr);
  assert.equal(b.order()?.["status"], "submitted");
  const done = await driven(b.dir);
  assert.equal(b.order()?.["status"], "approved", JSON.stringify(done.lines));
  assert.equal(done.outcome, "done");
});

test("the rule itself, on what no run can bring about: a record past proposed that only programs wrote, and a draft no line names", () => {
  const text = JSON.stringify({ status: "in-review" }), file = "legal/policies/p1.json";
  const line = { entity: file, agent: { kind: "agent", via: "program", session: "run:r1/t1" }, sha256: createHash("sha256").update(text).digest("hex") };
  const ask = { file, judged: text, after: { status: "draft" }, lines: [line], waiting: false };
  const draft = (body: unknown) => (body as { status?: string }).status === "draft";
  assert.match(String(heldFromProgram({ ...ask, proposed: draft })), /past its proposed stage/);
  assert.equal(heldFromProgram({ ...ask, proposed: () => true }), null);
  assert.match(String(heldFromProgram({ ...ask, proposed: () => true, waiting: true })), /put to a person/);
  assert.match(String(heldFromProgram({ ...ask, proposed: () => true, lines: [{ ...line, entity: `shared://${file}#title`, agent: { kind: "person" } }, line] })), /someone other than a program/);
});

test("held: an agent's own write, and a caller that says it is a program", async () => {
  for (const as of [{ actor_id: "assets-agent" }, { via: "program", actor_id: "assets-agent", provenance: { agent: { id: "assets-agent", session: "run:10.2.3/10.2.3.1.N1" } } }] satisfies Partial<RouterArgs>[]) {
    const b = business();
    await b.run(drafts());
    const r = await b.door(`${ORDERS}/wo-1`, { ...order, priority: "high" }, as);
    assert.equal((r.result as { draft?: boolean } | undefined)?.draft, true, JSON.stringify([as, r]));
    assert.deepEqual(b.order(), order);
  }
});
