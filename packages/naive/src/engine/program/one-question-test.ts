// One question that waits for a person holds up only the work that needs its answer (EE-645), on the real runner and a
// folder of files, with a new program for each call. The rules are those of docs/master/B15-programs/models/one-question/OneQuestion.tla.
//   node packages/naive/src/engine/program/one-question-test.ts

import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { ModelFake } from "../../core/effect/model.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { APPROVE, SET_UP, settingUp, boxes } from "./beside-for-tests.ts";
import { Keeper } from "./keeper.ts";
import { activity, allOf, every, has, process as program, task, typesOf, type Activity, type Check, type Program, type Rec } from "./program.ts";
import { openQuestions } from "./questions.ts";
import { programLayer, runProgram, versionOf, type RunTrace } from "./run.ts";

await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier), REQUESTS = placeOf(Request);
const project = (id: string, more: Value = {}) => ({ id, name: `TEST ${id}`, purpose: "TEST ONLY", sponsor: "Test Person", manager: "nobody yet", status: "proposed", ...more });
const supplier = (id: string, more: Value = {}) => ({ id, name: `TEST ${id}`, supplies: ["boxes"], status: "approved", ...more });
const request = (id: string, about: string) => ({ id, wants: "supplier", about, from: "13.2.3", status: "requested" });

/** Fails until the one project is active, and says nothing of any other. */
const active = (id: string): Check => every(PROJECTS, `${id} is active`, (r: Rec) => (r.id === id && r.value["status"] !== "active" ? `${id} is not active` : null));
const there = (place: string): Check => every(place, "nothing is wrong", () => null);

/** Asks a person who manages one project. */
const asks = (id: string, at: string): Activity => activity({ title: `Name who manages ${id}`, entry: has(SUPPLIERS), exit: active(id), tasks: {
  [`${at}.N1`]: task.person({ title: "Name one", act: modify(Project, ["manager", "status"]), reads: [Project], asks: { id: "name", text: `Who manages ${id}?` }, only: (r) => r.id === id && r.value["status"] !== "active", fill: ["manager"], confirm: { status: "active" } }),
} });
/** Asks a person to approve one supplier. */
const approves = (id: string, at: string): Activity => activity({ title: `Approve ${id}`, entry: has(SUPPLIERS), exit: every(SUPPLIERS, `${id} is approved`, (r: Rec) => (r.id === id && r.value["status"] !== "approved" ? `${id} is not approved` : null)), tasks: {
  [`${at}.N1`]: task.person({ title: "Approve it", act: modify(Supplier, ["status"]), reads: [Supplier], asks: { id: "approve", text: `Is ${id} good?` }, only: (r) => r.id === id && r.value["status"] !== "approved", confirm: { status: "approved" } }),
} });
/** Creates one project from the suppliers. It writes the type a question may change, and reads none of it. */
const makes = (id: string, at: string, exit: Check = there(PROJECTS)): Activity => activity({ title: `Set up ${id}`, entry: has(SUPPLIERS), exit, tasks: {
  [`${at}.N1`]: task.code.compute({ title: `Write ${id}`, act: create(Project, "id", { ids: [id] }), reads: [Supplier], compute: () => [{ id, value: project(id) }] }),
} });
/** Writes who manages the project `asked`, as it reads it then. It reads what the question may change. */
const tells = (at: string): Activity => activity({ title: "Tell who manages it", entry: has(PROJECTS), exit: there(REQUESTS), tasks: {
  [`${at}.N1`]: task.code.compute({ title: "Write it down", act: create(Request, "id", { ids: ["told"] }), reads: [Project], compute: (f) => [{ id: "told", value: request("told", String((f.records.get(PROJECTS) ?? []).find((r) => r.id === "asked")?.value["manager"])) }] }),
} });
/** Reads the note of who manages it, so it rests on the question through the activity between. */
const files = (at: string): Activity => activity({ title: "File the note", entry: has(SUPPLIERS), exit: there(REQUESTS), tasks: {
  [`${at}.N1`]: task.code.compute({ title: "File it", act: create(Request, "id", { ids: ["filed"] }), reads: [Request], compute: (f) => [{ id: "filed", value: request("filed", `${(f.records.get(REQUESTS) ?? []).filter((r) => r.id === "told").length} told`) }] }),
} });
const of = (activities: Program["activities"], more: { readonly maxTries?: number } = {}): Program => program({ id: "13.2.3", level: 3 }, { maxTries: 1, ...more, activities });

const business = (p: Program, records: Readonly<Record<string, readonly { readonly id: string }[]>>) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-one-question-"));
  const file = (rel: string) => ventureFile(dir, rel);
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(file(rel)), { recursive: true }); writeFileSync(file(rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  for (const [place, rs] of Object.entries(records)) for (const r of rs) put(`${place}/${r.id}.json`, r);
  const using = async <A>(work: Parameters<ReturnType<typeof ManagedRuntime.make>["runPromise"]>[0]): Promise<A> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => assert.fail("no model is asked")) }));
    try { return await rt.runPromise(work as never) as A; } finally { await rt.dispose(); }
  };
  const run = (opts: Parameters<typeof runProgram>[2] = {}) => using<RunTrace>(runProgram(p, dir, opts));
  const read = (place: string, id: string): Value | null => existsSync(file(`${place}/${id}.json`)) ? JSON.parse(readFileSync(file(`${place}/${id}.json`), "utf8")) as Value : null;
  /** Says yes to the question that asks this. */
  const yes = async (t: RunTrace, text: string, fill?: Value) => run({ answer: { run: t.run!, wait: waitOf(t, text), by: "Test Person", answer: "confirm", ...(fill ? { fill } : {}) } });
  return { dir, put, run, read, yes, using };
};
/** Every wait the run stands at, the oldest first. */
const waits = (t: RunTrace): readonly string[] => [...(t.waitsOn ? [t.waitsOn] : []), ...(t.alsoWaitsOn ?? [])];
const textOf = (t: RunTrace, wait: string): string => { const q = t.lines.findLast((l) => l.wait === wait)?.question; return q?.kind === "confirm" ? q.text : q?.kind ?? "none"; };
const questions = (t: RunTrace): readonly string[] => waits(t).map((w) => textOf(t, w));
const waitOf = (t: RunTrace, text: string): string => waits(t).find((w) => textOf(t, w) === text) ?? assert.fail(`nobody is asked "${text}", only ${questions(t).join(", ")}`);

const WHO = "Who manages asked?", OTHER = "Who manages other?", GOOD = "Is sup-2 good?";
const A = "13.2.3.1", B = "13.2.3.2", C = "13.2.3.3";

describe("work that does not need the answer goes on (NothingReadyStands)", () => {
  const p = of({ [A]: asks("asked", A), [B]: makes("free", B) });
  const start = { [SUPPLIERS]: [supplier("sup-1")], [PROJECTS]: [project("asked")] };

  test("it is done while the question waits", async () => {
    const b = business(p, start), t = await b.run();
    assert.deepEqual([t.outcome, questions(t)], ["waiting", [WHO]]);
    assert.ok(b.read(PROJECTS, "free"), "13.2.3.2 needs only the supplier, and it was never started");
  });

  test("the answer then finishes the run, and nothing is done twice", async () => {
    const b = business(p, start), last = await b.yes(await b.run(), WHO, { manager: "First Manager" });
    assert.deepEqual([last.outcome, b.read(PROJECTS, "asked")?.["manager"]], ["done", "First Manager"]);
    assert.equal(last.lines.filter((l) => l.task === `${B}.N1` && l.op === "write").length, 1);
  });

  test("a question about a missing record holds up nobody, and stands beside a person's question", async () => {
    const q = of({ [A]: asks("asked", A), [B]: activity({ ...tells(B), entry: has(placeOf(Requirement)) }), [C]: makes("free", C) });
    const b = business(q, start), t = await b.run();
    assert.deepEqual(questions(t), [WHO, "lacks"]);
    assert.ok(b.read(PROJECTS, "free"));
  });
});

describe("work that needs the answer waits for it (NeedsItWaits)", () => {
  const start = { [SUPPLIERS]: [supplier("sup-1")], [PROJECTS]: [project("asked")] };

  test("what reads the type the question may change starts after the answer, and reads the answer", async () => {
    const b = business(of({ [A]: asks("asked", A), [B]: tells(B) }), start), t = await b.run();
    assert.equal(b.read(REQUESTS, "told"), null, "it was told before anybody answered");
    const last = await b.yes(t, WHO, { manager: "First Manager" });
    assert.deepEqual([last.outcome, b.read(REQUESTS, "told")?.["about"]], ["done", "First Manager"]);
  });

  test("so does what rests on it through the work between", async () => {
    const b = business(of({ [A]: asks("asked", A), [B]: tells(B), [C]: files(C) }), start), t = await b.run();
    assert.equal(b.read(REQUESTS, "filed"), null, "it was filed before anything was told");
    const last = await b.yes(t, WHO, { manager: "First Manager" });
    assert.deepEqual([last.outcome, b.read(REQUESTS, "filed")?.["about"]], ["done", "1 told"]);
  });

  test("a check that looks at what is asked about is made again after the answer, and nobody is asked to try again (NoFalseAlarm)", async () => {
    const b = business(of({ [A]: asks("asked", A), [B]: makes("free", B, allOf(there(PROJECTS), active("asked"))) }), start), t = await b.run();
    assert.deepEqual([questions(t), b.read(PROJECTS, "free") !== null], [[WHO], true]);
    const last = await b.yes(t, WHO, { manager: "First Manager" });
    assert.deepEqual([last.outcome, last.lines.filter((l) => l.question?.kind === "retry").length], ["done", 0]);
  });
});

describe("several questions stand at once", () => {
  const p = of({ [A]: asks("asked", A), [B]: approves("sup-2", B) });
  const start = { [SUPPLIERS]: [supplier("sup-1"), supplier("sup-2", { status: "proposed" })], [PROJECTS]: [project("asked")] };

  test("each is put, the oldest first, and each is listed", async () => {
    const b = business(p, start), t = await b.run();
    assert.deepEqual(questions(t), [WHO, GOOD]);
    const listed = await b.using<readonly { readonly wait: string }[]>(openQuestions(b.dir).pipe(Effect.map((qs) => qs.map((q) => ({ wait: q.wait })))));
    assert.deepEqual(listed.map((q) => q.wait), waits(t));
  });

  for (const [first, second] of [[WHO, GOOD], [GOOD, WHO]] as const) {
    test(`they are answered in any order: "${first}" first (EachAnswerOnce)`, async () => {
      const b = business(p, start), t = await b.run(), stays = waitOf(t, second), fill = (q: string) => (q === WHO ? { manager: "First Manager" } : undefined);
      const next = await b.yes(t, first, fill(first));
      assert.deepEqual([next.outcome, waits(next)], ["waiting", [stays]], "the other question stands as it was put");
      const last = await b.yes(next, second, fill(second));
      assert.deepEqual([last.outcome, b.read(PROJECTS, "asked")?.["manager"], b.read(SUPPLIERS, "sup-2")?.["status"]], ["done", "First Manager", "approved"]);
    });
  }

  test("an answer given twice is refused the second time, and the other question stands", async () => {
    const b = business(p, start), t = await b.run(), next = await b.yes(t, GOOD);
    await assert.rejects(b.run({ answer: { run: t.run!, wait: waitOf(t, GOOD), by: "Test Person", answer: "confirm" } }), /not taken/);
    assert.deepEqual(questions(await b.run()), questions(next));
  });

  test("a person who ends the run at one question ends all of it", async () => {
    const b = business(p, start), t = await b.run();
    const last = await b.run({ answer: { run: t.run!, wait: waitOf(t, GOOD), answer: "end" } });
    assert.equal(last.outcome, "ended");
    assert.notEqual((await b.run()).run, t.run);
  });

  test("a stuck activity asks to try again beside the other question, and the answer to one leaves the other", async () => {
    const stuck = activity({ title: "Never right", entry: has(SUPPLIERS), exit: every(REQUESTS, "it says yes", (r) => (r.value["about"] === "yes" ? null : "it says no")), tasks: {
      [`${B}.N1`]: task.code.compute({ title: "Write it", act: create(Request, "id", { ids: ["told"] }), reads: [Supplier], compute: () => [{ id: "told", value: request("told", "no") }] }),
    } });
    const b = business(of({ [A]: asks("asked", A), [B]: stuck }), start), t = await b.run();
    assert.deepEqual(questions(t), [WHO, "retry"]);
    const next = await b.yes(t, WHO, { manager: "First Manager" });
    assert.deepEqual(questions(next), ["retry"]);
    b.put(`${REQUESTS}/told.json`, request("told", "yes"));
    assert.equal((await b.run()).outcome, "done");
  });
});

describe("a question stays true while other work goes on (NoStaleQuestion)", () => {
  const start = { [SUPPLIERS]: [supplier("sup-1")], [PROJECTS]: [project("asked"), project("other")] };
  /** Asks what a project is for, beside the question who manages it. */
  const purpose = activity({ title: "Say what it is for", entry: has(SUPPLIERS), exit: every(PROJECTS, "asked has a purpose of its own", (r) => (r.id === "asked" && r.value["purpose"] === "TEST ONLY" ? "asked has none" : null)), tasks: {
    [`${B}.N1`]: task.person({ title: "Say it", act: modify(Project, ["purpose", "sponsor"]), reads: [], asks: { id: "purpose", text: "What is asked for?" }, only: (r) => r.id === "asked" && r.value["purpose"] === "TEST ONLY", fill: ["purpose"], confirm: { sponsor: "Test Sponsor" } }),
  } });

  test("work of the same run that changes the record it asks about has it put again, before anybody answers", async () => {
    const b = business(of({ [A]: asks("asked", A), [B]: purpose }), start), t = await b.run();
    assert.deepEqual(questions(t), [WHO, "What is asked for?"]);
    const next = await b.yes(t, "What is asked for?", { purpose: "TEST Renamed" });
    assert.deepEqual(questions(next), [WHO]);
    const q = next.lines.findLast((l) => l.wait === waits(next)[0])?.question;
    assert.equal(q?.kind === "confirm" ? q.records[0]?.value["purpose"] : null, "TEST Renamed");
    const last = await b.yes(next, WHO, { manager: "First Manager" });
    assert.deepEqual([last.outcome, b.read(PROJECTS, "asked")?.["manager"], b.read(PROJECTS, "asked")?.["purpose"]], ["done", "First Manager", "TEST Renamed"]);
  });

  test("an answer about one record leaves a question about another record of the type as it was put", async () => {
    const b = business(of({ [A]: asks("asked", A), [B]: activity({ ...asks("other", B), tasks: { [`${B}.N1`]: task.person({ title: "Name one", act: modify(Project, ["manager", "status"]), reads: [], asks: { id: "name", text: OTHER }, only: (r) => r.id === "other" && r.value["status"] !== "active", fill: ["manager"], confirm: { status: "active" } }) } }) }), start);
    const t = await b.run();
    assert.deepEqual(questions(t), [WHO, OTHER]);
    const stays = waitOf(t, OTHER), next = await b.yes(t, WHO, { manager: "First Manager" });
    assert.deepEqual(waits(next), [stays]);
    assert.equal((await b.yes(next, OTHER, { manager: "Second Manager" })).outcome, "done");
  });

  test("a change from outside to one question's record puts that one again and leaves the other", async () => {
    const b = business(of({ [A]: asks("asked", A), [B]: approves("sup-2", B) }), { [SUPPLIERS]: [supplier("sup-1"), supplier("sup-2", { status: "proposed" })], [PROJECTS]: [project("asked")] });
    const t = await b.run(), stays = waitOf(t, WHO);
    b.put(`${SUPPLIERS}/sup-2.json`, supplier("sup-2", { status: "proposed", name: "TEST New name" }));
    const next = await b.run(), q = next.lines.findLast((l) => l.wait === waitOf(next, GOOD))?.question;
    assert.equal(q?.kind === "confirm" ? q.records[0]?.value["name"] : null, "TEST New name");
    assert.deepEqual([questions(next), waits(next)[0]], [[WHO, GOOD], stays], "the other question stands as it was put");
    const third = await b.yes(next, GOOD);
    assert.equal((await b.yes(third, WHO, { manager: "First Manager" })).outcome, "done");
  });

  test("a question somebody settled at another door while the run stood is dropped, and the other stands", async () => {
    const b = business(of({ [A]: asks("asked", A), [B]: approves("sup-2", B) }), { [SUPPLIERS]: [supplier("sup-1"), supplier("sup-2", { status: "proposed" })], [PROJECTS]: [project("asked")] });
    await b.run();
    b.put(`${SUPPLIERS}/sup-2.json`, supplier("sup-2"));
    assert.deepEqual(questions(await b.run()), [WHO]);
  });
});

describe("a record changes while two questions stand: what rests on it is done again, and the other question stands", () => {
  const LAST = "13.2.7.9", { [SET_UP]: sets, [APPROVE]: approve } = settingUp.activities, GO = "Go ahead with this project?";
  // The project is worked out from the supplier and asked about. Another person's question stands beside it.
  const p = program({ id: "13.2.7", level: 3 }, { maxTries: 1, activities: { [SET_UP]: sets!, [APPROVE]: approve!, [LAST]: approves("sup-2", LAST) } });
  const start = { [SUPPLIERS]: [boxes as { readonly id: string }, supplier("sup-2", { status: "proposed" })] };
  const other = { ...boxes, name: "TEST Other boxes" }, OLD = "TEST ONLY for TEST Boxes", NEW = "TEST ONLY for TEST Other boxes";
  const asked = (t: RunTrace, text: string) => { const q = t.lines.findLast((l) => l.wait === waitOf(t, text))?.question; return q?.kind === "confirm" ? q.records[0] : undefined; };

  test("a run that is looked at does it again, asks again with the reason, and leaves the other", async () => {
    const b = business(p, start), t = await b.run(), stays = waitOf(t, GOOD);
    assert.deepEqual([questions(t), asked(t, GO)?.value["purpose"]], [[GO, GOOD], OLD]);
    b.put(`${SUPPLIERS}/sup-1.json`, other);
    const next = await b.run();
    assert.deepEqual([asked(next, GO)?.value["purpose"], waitOf(next, GOOD)], [NEW, stays]);
    assert.match(asked(next, GO)?.back ?? "", /sup-1 changed while this was asked/);
    assert.equal((await b.yes(await b.yes(next, GOOD), GO)).outcome, "done");
  });

  test("an answer to the other question is taken, and this one is put again by the same run", async () => {
    const b = business(p, start), t = await b.run();
    b.put(`${SUPPLIERS}/sup-1.json`, other);
    const next = await b.yes(t, GOOD);
    assert.deepEqual([questions(next), asked(next, GO)?.value["purpose"], b.read(SUPPLIERS, "sup-2")?.["status"]], [[GO], NEW, "approved"]);
    assert.equal((await b.yes(next, GO)).outcome, "done");
  });

  test("what was approved before stays in force while its new version is asked about beside the other question", async () => {
    const b = business(p, start), t = await b.yes(await b.run(), GO), stays = waitOf(t, GOOD);
    b.put(`${SUPPLIERS}/sup-1.json`, other);
    const next = await b.run();
    assert.deepEqual([b.read(PROJECTS, "boxes")?.["purpose"], asked(next, GO)?.value["purpose"], waitOf(next, GOOD)], [OLD, NEW, stays]);
    const last = await b.yes(await b.yes(next, GOOD), GO);
    assert.deepEqual([last.outcome, b.read(PROJECTS, "boxes")?.["purpose"]], ["done", NEW], last.lines.map((l) => l.note).join("\n"));
  });
});

test("a run that was open before goes on in the old way, one question at a time (SameOrderAgain)", async () => {
  const p = of({ [A]: asks("asked", A), [B]: makes("free", B) }), b = business(p, { [SUPPLIERS]: [supplier("sup-1")], [PROJECTS]: [project("asked")] });
  // An older Naive opened this run and left it before its first step.
  await b.using(Effect.scoped(Effect.gen(function* () {
    const { runs } = (yield* Keeper)(b.dir), name = `${p.id}#`;
    yield* runs.claim(name);
    yield* runs.open(name, versionOf(p), typesOf(p));
  })));
  const t = await b.run();
  assert.deepEqual([questions(t), b.read(PROJECTS, "free")], [[WHO], null]);
  assert.deepEqual([(await b.yes(t, WHO, { manager: "First Manager" })).outcome, b.read(PROJECTS, "free") !== null], ["done", true]);
});
