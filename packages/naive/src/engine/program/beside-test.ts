// What a rerun does with a record its steps made before (./beside.ts, docs/master/B15-programs/run-again.md, EE-597), on the
// real runner, the real door and a folder. The person is played by the test, and no model is asked. What of this holds on a
// real Postgres too: ../../interfaces/tests/beside-on-postgres-test.ts. The rules are those of models/beside/Beside.tla.
//   node packages/naive/src/engine/program/beside-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { asProgramRun } from "../../core/effect/program-run.ts";
import { theRouter } from "../../core/effect/router-port.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create } from "./acts.ts";
import { leaving } from "./ask-first.ts";
import { Keeper } from "./keeper.ts";
import { boxes, cancelling, grading, PROJECTS, REQUESTS, SET_UP, settingUp, SUPPLIERS } from "./beside-for-tests.ts";
import { activity, every, has, process as program, task, type Program } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const PLAN = `${PROJECTS}/boxes`, PAY = `${REQUESTS}/pay-boxes`;
const notes = (t: RunTrace): string => t.lines.map((l) => `${l.activity} ${l.note}`).join("\n");

const business = (p: Program = settingUp) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-beside-")), at = (rel: string) => ventureFile(dir, `${rel}.json`);
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), JSON.stringify(v)); };
  const get = (rel: string): Value => JSON.parse(readFileSync(at(rel), "utf8")) as Value;
  put("venture", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  put(`${SUPPLIERS}/sup-1`, boxes);
  // Each call is a program of its own that starts and ends, as each command a founder gives is.
  const run = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, {}));
    try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); }
  };
  const says = (t: RunTrace, answer: Said["answer"]) => run({ answer: { run: t.run!, wait: String(t.waitsOn), answer, by: "ana" } });
  /** Says no to its question, and ends it when it asks whether to try again. */
  const end = async (t: RunTrace): Promise<RunTrace> => {
    const no = await says(t, "reject");
    return no.outcome === "waiting" ? run({ answer: { run: no.run!, wait: String(no.waitsOn), answer: "end" } }) : no;
  };
  const met = (t: RunTrace) => [...new Set(t.lines.filter((l) => l.state === "met").map((l) => l.activity))];
  const rerun = (old: RunTrace, step = Object.keys(p.activities)[0]!) => run({ rerun: { from: old.run!, step, by: "ana", met: met(old) } });
  /** A person writes a record through the door themselves. */
  const writes = async (rel: string, input: Value): Promise<void> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, {}));
    try { const a = await rt.runPromise(theRouter()!({ venture: `./${basename(dir)}`, workspace: dirname(dir), route: rel, action: "write", input, actor: "person", actor_id: "ana", via: "cli" } as never) as Effect.Effect<{ ok: boolean; error?: string }>); assert.ok(a.ok, a.error); } finally { await rt.dispose(); }
  };
  const drafts = (): readonly string[] => (existsSync(ventureFile(dir, "_drafts")) ? readdirSync(ventureFile(dir, "_drafts")).filter((f) => f.endsWith(".draft")) : []);
  const draft = (of = "projects__boxes"): Value => JSON.parse(readFileSync(ventureFile(dir, `_drafts/${drafts().find((f) => f.includes(of))}`), "utf8")) as Value;
  return { dir, put, get, run, says, end, rerun, writes, drafts, draft };
};
/** A business whose project a person approved, and the run that did it. */
const approved = async () => {
  const b = business(), asked = await b.run();
  assert.equal(asked.outcome, "waiting", notes(asked));
  const old = await b.says(asked, "confirm");
  assert.equal(old.outcome, "done", notes(old));
  assert.equal(b.get(PLAN)["status"], "active");
  return { ...b, old };
};

test("a record nobody approved is replaced at once, and the old version stays in the log (ReplacedAtOnce)", async () => {
  const b = business(), old = await b.end(await b.run());
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  const next = await b.rerun(old);
  assert.equal(b.get(PLAN)["purpose"], "TEST ONLY for TEST Other boxes", notes(next));
  assert.equal(next.outcome, "waiting", "and it is put to the person as before");
  assert.deepEqual(b.drafts(), []);
  const rt = ManagedRuntime.make(programLayer(settingUp, b.dir, {}));
  try {
    const was = await rt.runPromise(Effect.flatMap(Keeper, (k) => k(b.dir).versions(PROJECTS, "boxes")));
    assert.ok(was.some((v) => v.value["purpose"] === "TEST ONLY for TEST Boxes"), JSON.stringify(was));
  } finally { await rt.dispose(); }
});

test("an approved record stays in force while its new version waits, and a yes puts the new one in its place (InForceUntilYes)", async () => {
  const b = await approved();
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  const was = b.get(PLAN), next = await b.rerun(b.old);
  assert.equal(next.outcome, "waiting", notes(next));
  assert.deepEqual(b.get(PLAN), was, "what they approved stands, word for word");
  assert.deepEqual(b.draft(), { ...was, purpose: "TEST ONLY for TEST Other boxes" }, "the new version differs only in what the step now works out differently");
  const done = await b.says(next, "confirm");
  assert.equal(done.outcome, "done", notes(done));
  assert.deepEqual(b.get(PLAN), { ...was, purpose: "TEST ONLY for TEST Other boxes" });
  assert.equal(b.get(PAY)["about"], "TEST ONLY for TEST Other boxes");
  assert.deepEqual(b.drafts(), []);
});

test("a no leaves the approved record as it was, the run still finishes, and nobody is asked twice (InForceUntilYes, Ends)", async () => {
  const b = await approved();
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  const was = b.get(PLAN), done = await b.says(await b.rerun(b.old), "reject");
  assert.equal(done.outcome, "done", notes(done));
  assert.deepEqual(b.get(PLAN), was);
  assert.equal(b.get(PAY)["about"], "TEST ONLY for TEST Boxes", "what follows is worked out from the version in force");
  assert.deepEqual(b.drafts(), []);
});

test("work that comes out as before writes nothing and asks nobody (AsksOnlyForNews)", async () => {
  const b = await approved(), was = b.get(PLAN), next = await b.rerun(b.old);
  assert.equal(next.outcome, "done", notes(next));
  assert.deepEqual(b.get(PLAN), was);
  assert.deepEqual(b.drafts(), []);
});

test("what a person put into the record since is kept, unless the step now works that field out differently (KeepsTheirWords)", async () => {
  const b = await approved();
  await b.writes(PLAN, { ...b.get(PLAN), portfolio: "TEST home", manager: "cleo" });
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  await b.rerun(b.old);
  assert.equal(b.get(PLAN)["purpose"], "TEST ONLY for TEST Boxes", "a person wrote it last, so the new version waits");
  assert.deepEqual([b.draft()["purpose"], b.draft()["portfolio"], b.draft()["manager"], b.draft()["status"]], ["TEST ONLY for TEST Other boxes", "TEST home", "cleo", "active"]);
});

test("their words are kept by a second rerun too, though the version before was the run's own", async () => {
  const b = await approved();
  await b.writes(PLAN, { ...b.get(PLAN), manager: "cleo" });
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Second boxes" });
  const second = await b.says(await b.rerun(b.old), "confirm");
  assert.equal(second.outcome, "done", notes(second));
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Third boxes" });
  await b.rerun(second);
  assert.deepEqual([b.draft()["purpose"], b.draft()["manager"]], ["TEST ONLY for TEST Third boxes", "cleo"]);
});

test("a person's own version waits to be replaced though nobody approved the first one", async () => {
  const b = business(), old = await b.end(await b.run());
  await b.writes(PLAN, { ...b.get(PLAN), portfolio: "TEST home" });
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  await b.rerun(old);
  assert.equal(b.get(PLAN)["purpose"], "TEST ONLY for TEST Boxes");
  assert.equal(b.draft()["purpose"], "TEST ONLY for TEST Other boxes");
});

test("a record changed outside the door is taken for a person's", async () => {
  const b = business(), old = await b.end(await b.run());
  b.put(PLAN, { ...b.get(PLAN), portfolio: "TEST home" });
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  await b.rerun(old);
  assert.equal(b.get(PLAN)["purpose"], "TEST ONLY for TEST Boxes");
  assert.equal(b.draft()["portfolio"], "TEST home");
});

test("a record the step did not make stands, whoever made it (OnlyItsOwn)", async () => {
  const b = business(), theirs = { id: "boxes", name: "TEST crates", purpose: "TEST by hand", sponsor: "ben", status: "proposed" };
  await b.writes(PLAN, theirs);
  const old = await b.end(await b.run());
  await b.rerun(old);
  assert.deepEqual(b.get(PLAN), theirs);
  assert.deepEqual(b.drafts(), []);
});

test("a version still waiting from an earlier rerun makes way for the newer one, and goes when the work comes out as before (OneWaits)", async () => {
  const b = await approved();
  await b.writes(PLAN, { ...b.get(PLAN), portfolio: "TEST home" });
  // A process that asks nobody about the project leaves the new version waiting when its run ends.
  const quiet = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { [SET_UP]: settingUp.activities[SET_UP]! } });
  const again = async (name: string): Promise<void> => {
    b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name });
    const rt = ManagedRuntime.make(programLayer(quiet, b.dir, {}));
    try { const t = await rt.runPromise(runProgram(quiet, b.dir, { rerun: { from: b.old.run!, step: SET_UP, by: "ana", met: [] } })); assert.equal(t.outcome, "done", notes(t)); } finally { await rt.dispose(); }
  };
  await again("TEST Second boxes");
  assert.equal(b.draft()["purpose"], "TEST ONLY for TEST Second boxes");
  await again("TEST Third boxes");
  assert.deepEqual([b.drafts().length, b.draft()["purpose"], b.draft()["portfolio"]], [1, "TEST ONLY for TEST Third boxes", "TEST home"]);
  await again("TEST Boxes");
  assert.deepEqual(b.drafts(), []);
  assert.equal(b.get(PLAN)["purpose"], "TEST ONLY for TEST Boxes");
});

test("an ordinary run still leaves a record that is there as it stands", async () => {
  const b = await approved(), was = b.get(PLAN);
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  const next = await b.run();
  assert.equal(next.outcome, "done", notes(next));
  assert.deepEqual(b.get(PLAN), was);
  assert.deepEqual(b.drafts(), []);
});

test("a change to an approved record waits too, not only a record made again", async () => {
  const b = business(grading);
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, status: "candidate" });
  const old = await b.run();
  assert.equal(b.get(`${SUPPLIERS}/sup-1`)["note"], "1 kinds", "an ordinary run changes it live");
  await b.writes(`${SUPPLIERS}/sup-1`, { ...b.get(`${SUPPLIERS}/sup-1`), supplies: ["boxes", "tape"], note: "TEST good people" });
  await b.rerun(old);
  assert.equal(b.get(`${SUPPLIERS}/sup-1`)["note"], "TEST good people");
  assert.equal(b.drafts().length, 1);
});

test("a record a person completed is made again with what they filled in", async () => {
  const set = "13.2.4.1", nameNow = (f: { readonly records: ReadonlyMap<string, readonly { readonly value: Value }[]> }): string => `TEST ONLY: ${String(f.records.get(SUPPLIERS)?.[0]?.value["name"])}`;
  const p = program({ id: "13.2.4", level: 3 }, { maxTries: 1, activities: {
    [set]: activity({ title: "Set up a project", entry: has(SUPPLIERS), exit: every(PROJECTS, "is there", () => null), tasks: {
      [`${set}.N1`]: leaving(task.code.compute({ title: "Name it", act: create(Project), reads: [Supplier], compute: (f) => [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: nameNow(f) } }] }), ["sponsor"]),
      [`${set}.N2`]: task.person({ title: "Say who pays", act: create(Project), fill: ["sponsor"], reads: [Project], asks: { id: "sponsor", text: "Who pays for it?" }, confirm: {} }),
    } }),
  } });
  const b = business(p), asked = await b.run();
  const old = await b.run({ answer: { run: asked.run!, wait: String(asked.waitsOn), answer: "confirm", fill: { sponsor: "ana" }, by: "ana" } });
  assert.equal(old.outcome, "done", notes(old));
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name: "TEST Other boxes" });
  const next = await b.rerun(old);
  assert.equal(b.get(`${PROJECTS}/boxes`)["purpose"], "TEST ONLY: TEST Boxes", notes(next));
  const [held] = b.drafts();
  assert.ok(held, notes(next));
  const v = JSON.parse(readFileSync(ventureFile(b.dir, `_drafts/${held}`), "utf8")) as Value;
  assert.deepEqual([v["purpose"], v["sponsor"]], ["TEST ONLY: TEST Other boxes", "ana"]);
});

const nameSaid = (f: { readonly records: ReadonlyMap<string, readonly { readonly value: Value }[]> }): string => `TEST ONLY for ${String(f.records.get(SUPPLIERS)?.[0]?.value["name"])}`;
const later = async (b: ReturnType<typeof business>, name: string): Promise<void> => { b.put(`${SUPPLIERS}/sup-1`, { ...boxes, name }); };
/** One step that writes the project whole, as the tasks do that name only a place and no act. */
const whole = program({ id: "13.2.5", level: 3 }, { maxTries: 1, activities: {
  "13.2.5.1": activity({ title: "Write the project", entry: has(SUPPLIERS), exit: every(PROJECTS, "is there", () => null), tasks: {
    "13.2.5.1.N1": task.code.compute({ title: "Say what it is for", reads: [SUPPLIERS], writes: PROJECTS, compute: (f) => [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: nameSaid(f), sponsor: "ana", status: "proposed" } }] }),
  } }),
} });

test("a task that names no act keeps what a person put in too, and asks nobody when its work comes out as before (KeepsTheirWords, AsksOnlyForNews)", async () => {
  const b = business(whole), old = await b.run();
  assert.equal(old.outcome, "done", notes(old));
  await b.writes(PLAN, { ...b.get(PLAN), portfolio: "TEST home" });
  const same = await b.rerun(old);
  assert.deepEqual(b.drafts(), [], notes(same));
  await later(b, "TEST Other boxes");
  await b.rerun(old);
  assert.equal(b.get(PLAN)["purpose"], "TEST ONLY for TEST Boxes");
  assert.deepEqual([b.draft()["purpose"], b.draft()["portfolio"]], ["TEST ONLY for TEST Other boxes", "TEST home"]);
});

test("a no leaves the approved record as it was, also where a no says something in the record (InForceUntilYes)", async () => {
  const approve = Object.keys(settingUp.activities)[1]!, asks = settingUp.activities[approve]!, [name, ask] = Object.entries(asks.tasks)[0]!;
  assert.ok(ask.kind === "person");
  const p = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { [SET_UP]: settingUp.activities[SET_UP]!, [approve]: { ...asks, tasks: { [name]: { ...ask, reject: () => ({ status: "cancelled" }) } } } } });
  const b = business(p), old = await b.says(await b.run(), "confirm"), was = b.get(PLAN);
  assert.equal(was["status"], "active", notes(old));
  await later(b, "TEST Other boxes");
  const done = await b.says(await b.rerun(old), "reject");
  assert.deepEqual(b.get(PLAN), was, notes(done));
  assert.deepEqual(b.drafts(), []);
});

test("a draft somebody else left waiting is neither written over nor taken away", async () => {
  const b = await approved(), theirs = { ...b.get(PLAN), purpose: "TEST by an agent" };
  const rt = ManagedRuntime.make(programLayer(settingUp, b.dir, {}));
  try {
    const a = await rt.runPromise(theRouter()!({ venture: `./${basename(b.dir)}`, workspace: dirname(b.dir), route: PLAN, action: "write", input: theirs, actor: "agent", actor_id: "strategy", via: "mcp" } as never) as Effect.Effect<{ ok: boolean; error?: string }>);
    assert.ok(a.ok, a.error);
  } finally { await rt.dispose(); }
  assert.equal(b.draft()["purpose"], "TEST by an agent", "an agent's change to an approved project waits");
  await later(b, "TEST Other boxes");
  const next = await b.rerun(b.old);
  assert.equal(b.draft()["purpose"], "TEST by an agent", notes(next));
  assert.match(notes(next), /somebody else's draft of boxes waits for a person/);
});

test("what a step leaves to a person is not filled in by the step when it runs again", async () => {
  const set = "13.2.4.1", p = program({ id: "13.2.4", level: 3 }, { maxTries: 1, activities: {
    [set]: activity({ title: "Set up a project", entry: has(SUPPLIERS), exit: every(PROJECTS, "is there", () => null), tasks: {
      [`${set}.N1`]: leaving(task.code.compute({ title: "Name it", act: create(Project), reads: [Supplier], compute: (f) => [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: nameSaid(f), sponsor: "somebody the step guessed" } }] }), ["sponsor"]),
      [`${set}.N2`]: task.person({ title: "Say who pays", act: create(Project), fill: ["sponsor"], reads: [Project], asks: { id: "sponsor", text: "Who pays for it?" }, confirm: {} }),
    } }),
  } });
  const b = business(p), asked = await b.run();
  const old = await b.run({ answer: { run: asked.run!, wait: String(asked.waitsOn), answer: "confirm", fill: { sponsor: "ana" }, by: "ana" } });
  assert.equal(b.get(PLAN)["sponsor"], "ana", notes(old));
  await later(b, "TEST Other boxes");
  await b.rerun(old);
  assert.deepEqual([b.draft()["purpose"], b.draft()["sponsor"]], ["TEST ONLY for TEST Other boxes", "ana"]);
});

test("the draft says why it waits: a person stands behind the version in force", async () => {
  const b = business(), said = asProgramRun({ venture: `./${basename(b.dir)}`, workspace: dirname(b.dir), route: `${SUPPLIERS}/sup-2`, action: "write", input: { ...boxes, id: "sup-2", status: "candidate", note: "TEST new" }, actor: "agent", actor_id: "supply-chain-agent", via: "program" }, { run: "a-run", task: "4.2.8.1.N1", beside: true });
  await b.writes(`${SUPPLIERS}/sup-2`, { ...boxes, id: "sup-2", status: "candidate" });
  const rt = ManagedRuntime.make(programLayer(settingUp, b.dir, {}));
  try {
    const a = await rt.runPromise(theRouter()!(said as never) as Effect.Effect<{ ok: boolean; result?: { note?: string } }>);
    assert.match(a.result?.note ?? JSON.stringify(a), /^a person stands behind the version in force/);
  } finally { await rt.dispose(); }
});

test("a step that changes a record, and whose work comes out as before, keeps what a person put there since and asks nobody (KeepsTheirWords, AsksOnlyForNews)", async () => {
  const b = business(grading);
  b.put(`${SUPPLIERS}/sup-1`, { ...boxes, status: "candidate" });
  const old = await b.run();
  await b.writes(`${SUPPLIERS}/sup-1`, { ...b.get(`${SUPPLIERS}/sup-1`), note: "TEST good people" });
  const next = await b.rerun(old);
  assert.equal(next.outcome, "done", notes(next));
  assert.deepEqual([b.get(`${SUPPLIERS}/sup-1`)["note"], b.drafts()], ["TEST good people", []], notes(next));
});

/** An assistant's own change to a record, which waits because a person stands behind the record. */
const assistant = async (b: ReturnType<typeof business>, rel: string, input: Value, of = "strategy"): Promise<void> => {
  const rt = ManagedRuntime.make(programLayer(settingUp, b.dir, {}));
  try {
    const a = await rt.runPromise(theRouter()!({ venture: `./${basename(b.dir)}`, workspace: dirname(b.dir), route: rel, action: "write", input, actor: "agent", actor_id: of, via: "mcp" } as never) as Effect.Effect<{ ok: boolean; error?: string }>);
    assert.ok(a.ok, a.error);
  } finally { await rt.dispose(); }
};

test("a step that changes a record does not write over somebody else's draft of it either", async () => {
  const b = business(grading), at = `${SUPPLIERS}/sup-1`;
  b.put(at, { ...boxes, status: "candidate" });
  const old = await b.run();
  await b.writes(at, { ...b.get(at), status: "approved", supplies: ["boxes", "tape"] });
  await assistant(b, at, { ...b.get(at), name: "TEST by an agent" }, "supply-chain-agent");
  assert.equal(b.draft("sup-1")["name"], "TEST by an agent");
  const next = await b.rerun(old);
  assert.equal(b.draft("sup-1")["name"], "TEST by an agent", notes(next));
  assert.match(notes(next), /somebody else's draft of sup-1 waits for a person/);
});

test("a no to a version that an earlier rerun left waiting leaves the approved record as it was, and the version goes", async () => {
  const approve = Object.keys(settingUp.activities)[1]!, asks = settingUp.activities[approve]!, [name, ask] = Object.entries(asks.tasks)[0]!;
  assert.ok(ask.kind === "person");
  const p = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { [SET_UP]: settingUp.activities[SET_UP]!, [approve]: { ...asks, tasks: { [name]: { ...ask, reject: () => ({ status: "cancelled" }) } } } } });
  const quiet = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { [SET_UP]: settingUp.activities[SET_UP]! } });
  const b = business(p), old = await b.says(await b.run(), "confirm"), was = b.get(PLAN);
  await later(b, "TEST Other boxes");
  const rt = ManagedRuntime.make(programLayer(quiet, b.dir, {}));
  try { await rt.runPromise(runProgram(quiet, b.dir, { rerun: { from: old.run!, step: SET_UP, by: "ana", met: [] } })); } finally { await rt.dispose(); }
  assert.equal(b.draft()["purpose"], "TEST ONLY for TEST Other boxes");
  // Asked about by a run that did not draft it.
  const rt2 = ManagedRuntime.make(programLayer(p, b.dir, {}));
  let next: RunTrace;
  try { next = await rt2.runPromise(runProgram(p, b.dir, { rerun: { from: old.run!, step: approve, by: "ana", met: [SET_UP] } })); } finally { await rt2.dispose(); }
  assert.equal(next.outcome, "waiting", notes(next));
  const done = await b.says(next, "reject");
  assert.deepEqual(b.get(PLAN), was, notes(done));
  assert.deepEqual(b.drafts(), [], notes(done));
});

test("a no ends a version that an earlier rerun left waiting also where the record is not approved yet, and an ordinary run asks", async () => {
  const quiet = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { [SET_UP]: settingUp.activities[SET_UP]! } });
  const b = business(), old = await b.end(await b.run());
  await b.writes(PLAN, { ...b.get(PLAN), manager: "cleo" });
  const was = b.get(PLAN);
  await later(b, "TEST Other boxes");
  const rt = ManagedRuntime.make(programLayer(quiet, b.dir, {}));
  try { await rt.runPromise(runProgram(quiet, b.dir, { rerun: { from: old.run!, step: SET_UP, by: "ana", met: [] } })); } finally { await rt.dispose(); }
  assert.equal(b.draft()["purpose"], "TEST ONLY for TEST Other boxes");
  const asked = await b.run();
  assert.equal(asked.outcome, "waiting", notes(asked));
  const done = await b.says(asked, "reject");
  assert.deepEqual([b.get(PLAN), b.drafts()], [was, []], notes(done));
});

test("somebody else's draft still counts as waiting after the record itself was changed again", async () => {
  const b = await approved();
  await assistant(b, PLAN, { ...b.get(PLAN), purpose: "TEST by an agent" });
  await b.writes(PLAN, { ...b.get(PLAN), manager: "cleo" });
  assert.equal(b.draft()["purpose"], "TEST by an agent");
  await later(b, "TEST Other boxes");
  const next = await b.rerun(b.old);
  assert.equal(b.draft()["purpose"], "TEST by an agent", notes(next));
  assert.match(notes(next), /somebody else's draft of boxes waits for a person/);
});

/** A business whose project was set up by a run that asked nobody, with a manager a person put in, and other words from the supplier since. */
const setUpAlone = async (p: Program) => {
  const quiet = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { [SET_UP]: settingUp.activities[SET_UP]! } });
  const b = business(p), alone = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(quiet, b.dir, {}));
    try { return await rt.runPromise(runProgram(quiet, b.dir, opts)); } finally { await rt.dispose(); }
  };
  const old = await alone();
  assert.equal(old.outcome, "done", notes(old));
  await b.writes(PLAN, { ...b.get(PLAN), manager: "cleo" });
  await later(b, "TEST Other boxes");
  return { ...b, old, was: b.get(PLAN), again: () => alone({ rerun: { from: old.run!, step: SET_UP, by: "ana", met: [] } }) };
};

for (const act of [true, false]) test(`a no that says something in a record nobody approved yet says it in what stands, and the next rerun asks again${act ? "" : ", for a task that names no act"}`, async () => {
  const b = await setUpAlone(cancelling(act)), next = await b.rerun(b.old);
  assert.deepEqual([b.draft()["purpose"], b.draft()["manager"]], ["TEST ONLY for TEST Other boxes", "cleo"], notes(next));
  const done = await b.end(next);
  assert.deepEqual([b.get(PLAN), b.drafts()], [{ ...b.was, status: "cancelled" }, []], notes(done));
  const again = await b.again();
  assert.equal(b.draft()["purpose"], "TEST ONLY for TEST Other boxes", `the no is not taken for the step's own work: ${notes(again)}`);
});

test("a no that says something in what stands also ends a version that another run left waiting", async () => {
  const b = await setUpAlone(cancelling());
  await b.again();
  const asked = await b.run();
  assert.deepEqual([asked.outcome, b.draft()["purpose"]], ["waiting", "TEST ONLY for TEST Other boxes"], notes(asked));
  const done = await b.says(asked, "reject");
  assert.deepEqual([b.get(PLAN), b.drafts()], [{ ...b.was, status: "cancelled" }, []], notes(done));
});

for (const approved of [false, true]) test(`a no that is kept on the new version is written into that version, and what stands is not changed${approved ? ", also when it is approved" : ""}`, async () => {
  const p = cancelling(), [id, a] = Object.entries(p.activities)[1]!, [name, ask] = Object.entries(a.tasks)[0]!;
  assert.ok(ask.kind === "person");
  const b = await setUpAlone(program({ id: p.id, level: 3 }, { maxTries: 1, activities: { ...p.activities, [id]: { ...a, tasks: { [name]: { ...ask, turnedDown: "keep" } } } } }));
  if (approved) await b.writes(PLAN, { ...b.get(PLAN), status: "active" });
  const was = b.get(PLAN), done = await b.says(await b.rerun(b.old), "reject");
  assert.deepEqual([b.get(PLAN), b.draft()], [was, { ...was, purpose: "TEST ONLY for TEST Other boxes", status: "cancelled" }], notes(done));
});

for (const theirs of [false, true]) test(`a no is not written over what somebody else gave that field while the question stood, and the next no is taken${theirs ? ", also where another run left the version waiting" : ""}`, async () => {
  const b = await setUpAlone(cancelling());
  if (theirs) await b.again();
  const asked = theirs ? await b.run() : await b.rerun(b.old);
  assert.equal(asked.outcome, "waiting", notes(asked));
  for (const status of ["active", "on-hold"]) await b.writes(PLAN, { ...b.get(PLAN), status });
  const back = await b.says(asked, "reject");
  assert.deepEqual([back.outcome, b.get(PLAN)["status"], b.drafts().length], ["waiting", "on-hold", 1], notes(back));
  assert.match(notes(back), /status changed after it was asked about/);
  const done = await b.says(back, "reject");
  assert.deepEqual([b.get(PLAN), b.drafts()], [{ ...b.was, status: "cancelled" }, []], notes(done));
});
