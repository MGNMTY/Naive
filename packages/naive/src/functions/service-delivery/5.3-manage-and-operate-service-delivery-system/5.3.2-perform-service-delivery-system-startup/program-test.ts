// What starting up a service system leaves in a business, run for real: the program, the runner, the router and the files.
//   node "packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program-test.ts"
//
// Every record is practice text. It stands for no business and no person.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../../../core/effect/model.ts";
import type { Program } from "../../../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../../../engine/program/run.ts";
import { fileOf, runs, type Rec, type Records } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const TODAY = "2026-12-01", BEFORE = "2026-11-20", SYSTEM = "practice-system";
// The shared runner starts a program for the whole business, so it gets this one without its subject: every system in one run.
const { subject: _subject, ...whole } = program;

const OFFER = { id: "practice-offer", name: "Practice sessions", outcome: "The customer has a session", includes: ["One session"], price_model: "fixed", process: "practice-procedure", status: "offered" };
const { process: _process, ...UNWRITTEN } = OFFER;
const TOOL = { id: "practice-tool", title: "Practice tool", cluster: "scheduling", status: "connected" };
const KIT = { id: "practice-kit", name: "Practice kit", category: "other", status: "in-use" };
const ROOM = { id: "practice-room", kind: "premises", status: "active", end: null };
const HELPER = { id: "practice-helper", name: "Practice helper", supplies: ["Practice help"], status: "approved" };
const need = { needed_for: ["One session"] };
const PARTS = [
  { id: "tool", kind: "connection", connection: "practice-tool", ...need }, { id: "kit", kind: "fixed-asset", fixed_asset: "practice-kit", ...need },
  { id: "room", kind: "lease", lease: "practice-room", ...need }, { id: "helper", kind: "supplier", supplier: "practice-helper", ...need },
  { id: "guide", kind: "role", role: "Practice guide", ...need }, { id: "sign", kind: "other", other: "A sign on the door", ...need },
] as const;
const system = (status: string, more: Rec = {}): Rec => ({ id: SYSTEM, name: "Practice system", offer: "practice-offer", status, parts: PARTS, ...more });
const TRIAL = { on: TODAY, tried: "Book and give one practice session", passed: true, evidence: "The session was given and written down" };
const OLD = { ...TRIAL, on: BEFORE };
const given = (s: Rec, over: Records = {}): Records => ({ "service-offer": [OFFER], connection: [TOOL], "fixed-asset": [KIT], lease: [ROOM], supplier: [HELPER], "service-system": [s], ...over });
const at = fileOf("service-system", SYSTEM);
const said = (t: RunTrace): string => [t.why, ...t.lines.map((l) => l.note)].join("\n");

/** One activity, once, on these records: what the system is after it, who was asked, and that nothing else was written. */
const once = async (activity: string, records: Records, answer: "yes" | "no" | null = null) => {
  const [first, again] = await runs(whole, activity, [{ put: records, answer }, {}]);
  const known = new Set(Object.entries(records).flatMap(([type, rs]) => rs.map((r) => fileOf(type, String(r["id"])))));
  assert.equal(first!.modelAsked, 0, "code and people settle all of this");
  assert.ok(!said(first!.trace).includes("held as a draft") && !said(first!.trace).includes("refused by the door"), said(first!.trace));
  return { is: first!.files.get(at), asked: first!.asked, says: said(first!.trace), outcome: first!.trace.outcome, later: again!, made: [...first!.files].filter(([f]) => !known.has(f)) };
};

// 5.3.2.N1
test("N1 a planned system whose parts are all in place starts", async () => {
  const r = await once("5.3.2.N1", given(system("planned")));
  assert.deepEqual(r.is, system("starting", { updated: TODAY }));
  assert.deepEqual([r.outcome, r.asked, r.made], ["done", [], []]);
  assert.deepEqual(r.later.files.get(at), r.is, "run again, nothing is written");
});

test("N1 a plan that planning writes again while startup is starting it is left as planning has it, and is started once it is agreed", async () => {
  const again = system("draft", { changed: "The offer promises something else" }), n1 = whole.activities["5.3.2.N1"]!, task = n1.tasks["5.3.2.N1.N1"]!;
  assert.ok(task.kind === "compute");
  let business = "", worked = 0;
  type Written = { readonly id: string; readonly value: Rec };
  // Planning (5.3.1.N2.N2) puts the plan back to a draft after startup read it as planned and before startup writes.
  const cross = (out: readonly Written[]) => {
    if (worked++ === 0) { assert.equal(out.length, 1, "startup means to start it"); writeFileSync(join(business, at), `${JSON.stringify(again, null, 2)}\n`); }
    return out;
  };
  // A task's rule may be an Effect or a plain function (EE-542).
  const either = (made: readonly Written[] | Effect.Effect<readonly Written[], unknown>) => Effect.isEffect(made) ? Effect.map(made, cross) : cross(made);
  const crossed = { ...whole, activities: { ...whole.activities, "5.3.2.N1": { ...n1, tasks: { "5.3.2.N1.N1": { ...task, compute: (f: Parameters<typeof task.compute>[0]) => either(task.compute(f)) } } } } } as Program;
  const [first, agreed] = await runs(crossed, "5.3.2.N1", [{ put: given(system("planned")) }, { put: { "service-system": [system("planned")] } }], undefined, (dir) => { business = dir; });
  assert.deepEqual(first!.files.get(at), again, "nothing of what planning wrote is written over");
  assert.deepEqual(agreed!.files.get(at), system("starting", { updated: TODAY }));
});

const BROKEN: readonly (readonly [string, string, Records, string])[] = [
  ["a connection that is failing", "tool", { connection: [{ ...TOOL, status: "failing" }] }, "connection/practice-tool is failing"],
  ["a connection nobody made", "tool", { connection: [{ ...TOOL, status: "declared" }] }, "connection/practice-tool is declared"],
  ["a connection that says no status", "tool", { connection: [{ id: "practice-tool", cluster: "scheduling" }] }, "connection/practice-tool is declared"],
  ["a connection that was revoked", "tool", { connection: [{ ...TOOL, status: "revoked" }] }, "connection/practice-tool is revoked"],
  ["a connection that is gone", "tool", { connection: [] }, "connection/practice-tool is not there"],
  ["an asset in repair", "kit", { "fixed-asset": [{ ...KIT, status: "in-repair" }] }, "fixed-asset/practice-kit is in-repair"],
  ["an asset that was disposed of", "kit", { "fixed-asset": [{ ...KIT, status: "disposed" }] }, "fixed-asset/practice-kit is disposed"],
  ["a lease nobody signed", "room", { lease: [{ ...ROOM, status: "proposed" }] }, "lease/practice-room is proposed"],
  ["a lease that ended", "room", { lease: [{ ...ROOM, status: "ended" }] }, "lease/practice-room is ended"],
  ["a lease given up, past its last day", "room", { lease: [{ ...ROOM, status: "notice-given", end: "2026-11-30" }] }, "lease/practice-room ended on 2026-11-30"],
  ["a supplier nobody approved", "helper", { supplier: [{ ...HELPER, status: "candidate" }] }, "supplier/practice-helper is candidate"],
  ["a supplier that is suspended", "helper", { supplier: [{ ...HELPER, status: "suspended" }] }, "supplier/practice-helper is suspended"],
  ["a supplier that is retired", "helper", { supplier: [{ ...HELPER, status: "retired" }] }, "supplier/practice-helper is retired"],
];
for (const [what, part, over, words] of BROKEN) {
  test(`N1 with ${what} it stays planned, and the run names the part`, async () => {
    const r = await once("5.3.2.N1", given(system("planned"), over));
    assert.deepEqual(r.is, system("planned"));
    assert.ok(r.says.includes(`part ${part}: ${words}`), r.says);
    assert.deepEqual([r.outcome, r.made], ["done", []]);
  });
  test(`N4 with ${what} a live system is held, and the reason names the part`, async () => {
    const r = await once("5.3.2.N4", given(system("live", { live_since: BEFORE, trial: OLD }), over));
    const { held_because, ...rest } = r.is ?? {};
    assert.ok(String(held_because).includes(`part ${part}: ${words}`), String(held_because));
    assert.deepEqual(rest, system("held", { live_since: BEFORE, trial: OLD, updated: TODAY }));
    assert.deepEqual([r.asked, r.made], [[], []], "code holds it and asks nobody");
    assert.deepEqual(r.later.files.get(at), r.is, "run again, nothing is written");
  });
}
for (const [what, over, words] of [
  ["a supplier approved with open findings", { supplier: [{ ...HELPER, status: "conditional" }] }, "supplier/practice-helper is conditional"],
  ["a lease given up that has not ended", { lease: [{ ...ROOM, status: "notice-given", end: "2027-03-31" }] }, "lease/practice-room is notice-given, and its last day is 2027-03-31"],
] as const) test(`${what} can still be used: a live system stays live, and whoever puts one live is told`, async () => {
  assert.deepEqual((await once("5.3.2.N4", given(system("live", { live_since: BEFORE, trial: OLD }), over))).is, system("live", { live_since: BEFORE, trial: OLD }));
  const r = await once("5.3.2.N3", given(system("starting", { trial: TRIAL }), over), "yes");
  assert.ok(r.says.includes(words), r.says);
  const reasons = r.made[0]![1]["reasons"] as readonly { readonly claim: string; readonly kind: string }[];
  assert.ok(reasons.some((x) => x.kind === "against" && x.claim.includes(words)), JSON.stringify(reasons));
});

test("N1 a part that names no record is not in place", async () => {
  const parts = PARTS.map(({ ...p }) => p.id === "tool" ? { id: p.id, kind: p.kind, ...need } : p), r = await once("5.3.2.N1", given(system("planned", { parts })));
  assert.deepEqual(r.is, system("planned", { parts }));
  assert.ok(r.says.includes("part tool: it names no connection"), r.says);
});
/** The parts with one a person says is not there, which no record can show. */
const missing = PARTS.map((p) => p.id === "guide" ? { ...p, check: { passed: false, on: BEFORE, evidence: "Nobody has the role" } } : p);
test("N1 a part a person says is not there keeps the system planned", async () => {
  const parts = missing, r = await once("5.3.2.N1", given(system("planned", { parts })));
  assert.deepEqual(r.is, system("planned", { parts }));
  assert.ok(r.says.includes("part guide: Nobody has the role"), r.says);
});
for (const [what, offers] of [["is not for sale yet", [{ ...OFFER, status: "draft" }]], ["was retired", [{ ...OFFER, status: "retired" }]], ["is gone", []]] as const) {
  test(`N1, N2 and N3 with an offer that ${what} nothing starts, is tried or goes live`, async () => {
    const over = { "service-offer": offers };
    const one = await once("5.3.2.N1", given(system("planned"), over)), two = await once("5.3.2.N2", given(system("starting"), over)), three = await once("5.3.2.N3", given(system("starting", { trial: TRIAL }), over));
    assert.deepEqual([one.is, two.is, three.is], [system("planned"), system("starting"), system("starting", { trial: TRIAL })]);
    assert.deepEqual([two.asked, three.asked], [[], []]);
    for (const r of [one, two, three]) assert.ok(r.says.includes("service-offer/practice-offer"), r.says);
  });
}
for (const status of ["draft", "turned-down", "retired"]) test(`a system that is ${status} is left as it is by every activity`, async () => {
  for (const a of ["5.3.2.N1", "5.3.2.N2", "5.3.2.N3", "5.3.2.N4"]) {
    const s = system(status, { parts: PARTS }), r = await once(a, given(s, { connection: [] }));
    assert.deepEqual([r.is, r.asked, r.made], [s, [], []], a);
  }
});
test("with no service system the run waits, and nobody is asked for one while 5.3.1 can make it from the offer", async () => {
  const { "service-system": _none, ...rest } = given(system("planned"));
  const [got] = await runs(whole, "5.3.2.N1", [{ put: rest }]);
  assert.equal(got!.trace.outcome, "waiting");
  assert.ok(said(got!.trace).includes("service-delivery/service-systems"), said(got!.trace));
  assert.deepEqual([got!.files.has(fileOf("request", "wants-service-system")), got!.files.size], [false, Object.values(rest).flat().length]);
});
test("with no service system and no offer to make one from, the run asks for one once, in the name of the process", async () => {
  const { "service-system": _none, "service-offer": _offer, ...rest } = given(system("planned"));
  const [got] = await runs(whole, "5.3.2.N1", [{ put: rest }]);
  assert.equal(got!.trace.outcome, "waiting");
  const asked = got!.files.get(fileOf("request", "wants-service-system"));
  assert.deepEqual([asked?.["wants"], asked?.["from"]], ["service-system", "5.3.2"]);
});

/** A whole business and the real process on it, one system at a time, where a person can give words and fields with an answer. */
const business = (records: Records, only?: string) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-startup-")), wait = new Map<string, RunTrace>();
  const p = only ? { ...program, activities: { [only]: program.activities[only]! } } : program;
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "practice", name: "Practice", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const store = (more: Records): void => { for (const [type, rs] of Object.entries(more)) for (const r of rs) put(fileOf(type, String(r["id"])), r); };
  store(records);
  const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => { throw new assert.AssertionError({ message: "a model is asked" }); }) }, layerMemory));
  const go = async (id: string, more = {}): Promise<RunTrace> => { const t = await rt.runPromise(runProgram(p, dir, { subject: id, ...more }).pipe(Effect.timeout("20 seconds"))); wait.set(id, t); return t; };
  const read = (type: string, id: string): Rec => JSON.parse(readFileSync(join(dir, fileOf(type, id)), "utf8")) as Rec;
  return {
    store, read, run: (id = SYSTEM) => go(id), is: (id = SYSTEM) => read("service-system", id),
    asks: (id = SYSTEM): string | null => { const t = wait.get(id); return t?.outcome === "waiting" && t.waitsOn ? t.waitsOn.split("/")[1]! : null; },
    says: (id = SYSTEM): string => said(wait.get(id)!),
    answer: (yes: boolean, more: { readonly fill?: Rec; readonly why?: string; readonly by?: string } = {}, id = SYSTEM) => {
      const t = wait.get(id)!;
      return go(id, { answer: { run: t.run!, wait: String(t.waitsOn), answer: yes ? "confirm" : "reject", by: "practice-person", ...more } });
    },
    end: async () => { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); },
  };
};
type Business = ReturnType<typeof business>;
const on = async (records: Records, only: string | undefined, does: (_b: Business) => Promise<void>): Promise<void> => { const b = business(records, only); try { await does(b); } finally { await b.end(); } };

// 5.3.2.N2
test("N2 a person is asked to try a system that is starting, is told the offer's procedure and the parts no record shows, and what they say is kept", () => on(given(system("starting")), "5.3.2.N2", async (b) => {
  await b.run();
  assert.equal(b.asks(), "5.3.2.N2.N1");
  for (const w of ["Practice sessions", "practice-procedure", "Practice guide", "A sign on the door"]) assert.ok(b.says().includes(w), `${w} in ${b.says()}`);
  await b.answer(true, { fill: { trial: TRIAL } });
  assert.deepEqual(b.is(), system("starting", { trial: TRIAL, updated: TODAY }));
  assert.equal((await b.run()).outcome, "done", "and nobody is asked again");
  assert.deepEqual(b.is(), system("starting", { trial: TRIAL, updated: TODAY }));
}));
for (const [what, trial, why] of [
  ["nothing about it", undefined, "say what the trial showed"],
  ["no evidence", { on: TODAY, tried: "One session", passed: true }, "evidence"],
  ["a day that has not come", { ...TRIAL, on: "2026-12-02" }, "has not come yet"],
  ["a day before the system last changed", OLD, "before the system last changed"],
  ["a part the system has not got", { ...TRIAL, passed: false, failed_part: "lamp" }, "has no part lamp"],
  ["a part that failed in a trial that passed", { ...TRIAL, failed_part: "tool" }, "passed and that a part failed"],
] as const) test(`N2 a trial with ${what} is sent back with the reason, and nothing is written`, () => on(given(system("starting", { updated: TODAY })), "5.3.2.N2", async (b) => {
  await b.run();
  await b.answer(true, trial ? { fill: { trial } } : {});
  assert.equal(b.asks(), "5.3.2.N2.N1");
  assert.ok(b.says().includes(why), b.says());
  assert.deepEqual(b.is(), system("starting", { updated: TODAY }));
}));
test("N2 a no leaves the system untried, the run says so, and the next run asks again", () => on(given(system("starting")), "5.3.2.N2", async (b) => {
  await b.run();
  const t = await b.answer(false);
  assert.deepEqual([t.outcome, t.grade], ["done", "lower"]);
  assert.ok(b.says().includes("practice-system is not tried yet"), b.says());
  assert.deepEqual(b.is(), system("starting"));
  await b.run();
  assert.equal(b.asks(), "5.3.2.N2.N1");
}));
test("N2 a trial that failed with no part to blame is tried again, and the old one is no answer", () => on(given(system("starting", { trial: { ...TRIAL, passed: false, evidence: "The steps are in the wrong order" } })), "5.3.2.N2", async (b) => {
  await b.run();
  assert.equal(b.asks(), "5.3.2.N2.N1");
  assert.ok(b.says().includes("The steps are in the wrong order"), b.says());
  await b.answer(true);
  assert.equal(b.asks(), "5.3.2.N2.N1");
  await b.answer(true, { fill: { trial: TRIAL } });
  assert.deepEqual(b.is(), system("starting", { trial: TRIAL, updated: TODAY }));
}));
test("N2 an offer with no written procedure is not tried, and the run says what is missing", async () => {
  const r = await once("5.3.2.N2", given(system("starting"), { "service-offer": [UNWRITTEN] }));
  assert.deepEqual([r.is, r.asked], [system("starting"), []]);
  assert.ok(r.says.includes("5.1.2.4"), r.says);
  assert.deepEqual((await once("5.3.2.N2", given(system("starting"), { "service-offer": [{ ...UNWRITTEN, runbook: "service-delivery/practice-runbook.md" }] }))).asked, [SYSTEM], "a runbook is a procedure too");
});
test("N2 a procedure that changed while the person tried it sends the trial back", () => on(given(system("starting")), "5.3.2.N2", async (b) => {
  await b.run();
  b.store({ "service-offer": [{ ...OFFER, process: "another-procedure" }] });
  await b.answer(true, { fill: { trial: TRIAL } });
  assert.deepEqual(b.is(), system("starting"));
  assert.ok(b.says().includes("another-procedure"), b.says());
}));
test("N2 a system with a broken part is not tried", async () => {
  const r = await once("5.3.2.N2", given(system("starting"), { connection: [{ ...TOOL, status: "failing" }] }));
  assert.deepEqual([r.is, r.asked], [system("starting"), []]);
});

// 5.3.2.N3
test("N3 a person's yes puts a tried system live today, and the decision is a record of its own", async () => {
  const r = await once("5.3.2.N3", given(system("starting", { trial: TRIAL })), "yes");
  assert.deepEqual(r.is, system("live", { trial: TRIAL, live_since: TODAY, updated: TODAY }));
  assert.deepEqual([r.asked, r.made.map(([f]) => f)], [[SYSTEM], [fileOf("decision-record", "go-live-practice-system")]]);
  const { reasons, provenance, ...d } = r.made[0]![1];
  assert.deepEqual(d, { id: "go-live-practice-system", question: "Should Practice system go live?", options: ["go live", "hold it"], answer: "go live", class: "production-ship", status: "decided" });
  assert.equal((provenance as Rec)["approved_by"], "practice-person");
  for (const w of [TRIAL.tried, TRIAL.evidence, "connection/practice-tool", "service-delivery/service-systems/practice-system", "Practice guide"]) assert.ok(JSON.stringify(reasons).includes(w), `${w} in ${JSON.stringify(reasons)}`);
  assert.deepEqual([r.later.asked, r.later.files], [[], new Map([...r.later.files].map(([f, v]) => [f, f === at ? r.is! : v]))]);
});
test("N3 a no holds the system with the person's reason, and a no with no reason is asked again", async () => {
  const r = await once("5.3.2.N3", given(system("starting", { trial: TRIAL })), "no");
  assert.deepEqual([r.is, r.made], [system("held", { trial: TRIAL, held_because: "The person says so", updated: TODAY }), []]);
  await on(given(system("starting", { trial: TRIAL })), "5.3.2.N3", async (b) => {
    await b.run();
    await b.answer(false);
    assert.deepEqual([b.asks(), b.is()], ["5.3.2.N3.N1", system("starting", { trial: TRIAL })]);
  });
});
for (const [what, more, over] of [
  ["was never tried", {}, {}], ["failed its trial", { trial: { ...TRIAL, passed: false } }, {}], ["has a trial with no evidence", { trial: { on: TODAY, tried: "One session", passed: true } }, {}],
  ["has a trial dated tomorrow", { trial: { ...TRIAL, on: "2026-12-02" } }, {}],
  ["has a broken part", { trial: TRIAL }, { connection: [{ ...TOOL, status: "failing" }] }],
  ["has a part a person says is not there", { trial: TRIAL, parts: missing }, {}],
  ["was started again by hand with an old trial", { trial: TRIAL, held_because: "It was held" }, {}], ["was live before and was started again by hand", { trial: TRIAL, live_since: BEFORE }, {}],
] as const) test(`N3 nobody is asked to put a system live that ${what}`, async () => {
  const s = system("starting", more), r = await once("5.3.2.N3", given(s, over));
  assert.deepEqual([r.is, r.asked, r.made], [s, [], []]);
});
test("N3 a part that breaks while the question stands takes the question back", () => on(given(system("starting", { trial: TRIAL })), "5.3.2.N3", async (b) => {
  await b.run();
  b.store({ connection: [{ ...TOOL, status: "failing" }] });
  await b.answer(true);
  assert.deepEqual(b.is(), system("starting", { trial: TRIAL }));
}));
test("N3 only somebody with the right to decide it puts a system live", () => on({ ...given(system("starting", { trial: TRIAL })), people: [{ people: [{ id: "practice-person", name: "Practice person", role: "founder" }, { id: "practice-helper", name: "Practice helper", role: "operations-lead" }] }] }, "5.3.2.N3", async (b) => {
  await b.run();
  await b.answer(true, { by: "practice-helper" });
  assert.deepEqual([b.asks(), b.is()["status"]], ["5.3.2.N3.N1", "starting"]);
  await b.answer(true);
  assert.equal(b.is()["status"], "live");
}));

// 5.3.2.N4
const HELD = "Held by the check of its parts: part tool: connection/practice-tool is failing", FAILING = { connection: [{ ...TOOL, status: "failing" }] }, REPAIR = { "fixed-asset": [{ ...KIT, status: "in-repair" }] };
const WAS_LIVE = { trial: OLD, live_since: BEFORE, held_because: HELD };
test("N4 once every part is right the system starts again, and nobody is asked to put it live on the trial from before", async () => {
  const r = await once("5.3.2.N4", given(system("held", WAS_LIVE))), again = system("starting", { ...WAS_LIVE, updated: TODAY });
  assert.deepEqual([r.is, r.asked, r.made], [again, [], []]);
  assert.deepEqual(r.later.files.get(at), r.is, "run again, nothing is written");
  assert.deepEqual((await once("5.3.2.N3", given(again))).asked, []);
  assert.deepEqual((await once("5.3.2.N2", given(again))).asked, [SYSTEM]);
});
test("N4 a system started again is held again, for what is wrong now", async () => {
  const s = system("starting", WAS_LIVE);
  assert.deepEqual((await once("5.3.2.N4", given(s, FAILING))).is, system("held", { ...WAS_LIVE, updated: TODAY }));
  assert.deepEqual((await once("5.3.2.N4", given(s, REPAIR))).is, system("held", { ...WAS_LIVE, held_because: "Held by the check of its parts: part kit: fixed-asset/practice-kit is in-repair", updated: TODAY }));
});
test("N4 a held system says what holds it now when another part fails, and keeps a person's own reason", async () => {
  const s = system("held", WAS_LIVE);
  assert.deepEqual((await once("5.3.2.N4", given(s, REPAIR))).is, system("held", { ...WAS_LIVE, held_because: "Held by the check of its parts: part kit: fixed-asset/practice-kit is in-repair", updated: TODAY }));
  const theirs = system("held", { trial: TRIAL, held_because: "The price is not agreed" });
  assert.deepEqual((await once("5.3.2.N4", given(theirs, REPAIR))).is, theirs);
});
const FAILED = { ...TRIAL, passed: false, failed_part: "guide", evidence: "Nobody knew the steps" };
test("N4 a part that failed in the trial holds the system, and a person says when it is right again", async () => {
  const s = given(system("starting", { trial: FAILED })), because = "part guide: it failed in the trial of 2026-12-01: Nobody knew the steps", held = system("held", { trial: FAILED, held_because: because, updated: TODAY });
  const silent = await once("5.3.2.N4", s);
  assert.deepEqual([silent.is, silent.asked], [held, [SYSTEM]]);
  assert.ok(silent.says.includes(because), silent.says);
  assert.deepEqual((await once("5.3.2.N4", s, "no")).is, held);
  assert.deepEqual((await once("5.3.2.N4", s, "yes")).is, system("starting", { updated: TODAY }));
});
test("N4 a part a person says is not there holds a live system, and their yes puts the part right", async () => {
  const s = given(system("live", { trial: OLD, live_since: BEFORE, parts: missing }));
  assert.deepEqual((await once("5.3.2.N4", s)).is, system("held", { trial: OLD, live_since: BEFORE, parts: missing, held_because: "part guide: Nobody has the role", updated: TODAY }));
  assert.deepEqual((await once("5.3.2.N4", s, "yes")).is, system("starting", { parts: PARTS.map((p) => p.id === "guide" ? { ...p, check: { passed: true, on: TODAY, evidence: "practice-person said it is right again" } } : p), updated: TODAY }));
});
test("N4 what a person held is left to a person, and their words are not written over", async () => {
  const s = system("held", { trial: TRIAL, held_because: "The price is not agreed", updated: BEFORE });
  const silent = await once("5.3.2.N4", given(s));
  assert.deepEqual([silent.is, silent.asked], [s, [SYSTEM]]);
  const broken = await once("5.3.2.N4", given(s, { connection: [{ ...TOOL, status: "failing" }] }));
  assert.deepEqual([broken.is, broken.asked], [s, []], "with a part broken as well there is nothing to ask yet");
  assert.deepEqual((await once("5.3.2.N4", given(s), "yes")).is, system("starting", { updated: TODAY }));
});
test("N4 a live system whose parts are all in place is left alone", async () => {
  const s = system("live", { trial: OLD, live_since: BEFORE }), r = await once("5.3.2.N4", given(s));
  assert.deepEqual([r.is, r.asked, r.made], [s, [], []]);
});

test("N4 a live system that carries an old reason is held for what is wrong now", async () => {
  const old = { trial: OLD, live_since: BEFORE, held_because: "The price is not agreed" }, r = await once("5.3.2.N4", given(system("live", old), FAILING));
  assert.deepEqual([r.is, r.asked], [system("held", { ...old, held_because: HELD, updated: TODAY }), []]);
});

// The whole process, one system at a time.
test("a no to going live holds the system, and the same run asks when it is put right", () => on(given(system("starting", { trial: TRIAL })), undefined, async (b) => {
  await b.run();
  await b.answer(false, { why: "The price is not agreed" });
  assert.deepEqual([b.is()["status"], b.is()["held_because"], b.asks()], ["held", "The price is not agreed", "5.3.2.N4.N3"]);
  await b.answer(true);
  assert.deepEqual(b.is(), system("starting", { updated: TODAY }));
}));
test("a system goes from planned to live, is held when a part fails, and needs a new trial and a new decision to be live again", () => on(given(system("planned")), undefined, async (b) => {
  await b.run();
  assert.deepEqual([b.is()["status"], b.asks()], ["starting", "5.3.2.N2.N1"]);
  await b.answer(true, { fill: { trial: TRIAL } });
  assert.equal(b.asks(), "5.3.2.N3.N1");
  assert.equal((await b.answer(true)).outcome, "done");
  assert.equal(b.is()["status"], "live");
  b.store({ connection: [{ ...TOOL, status: "failing" }] });
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.is()["status"], "held");
  b.store({ connection: [TOOL] });
  await b.run();
  assert.equal(b.is()["status"], "starting");
  await b.run();
  assert.equal(b.asks(), "5.3.2.N2.N1", "a new trial before any decision");
  await b.answer(true, { fill: { trial: { ...TRIAL, evidence: "The second trial went well" } } });
  assert.deepEqual(b.is(), system("starting", { trial: { ...TRIAL, evidence: "The second trial went well" }, updated: TODAY }));
  assert.equal(b.asks(), "5.3.2.N3.N1");
  await b.answer(true);
  assert.equal(b.is()["status"], "live");
  assert.ok(JSON.stringify(b.read("decision-record", "go-live-practice-system")["reasons"]).includes(TRIAL.evidence), "the first decision stands as it was");
  assert.ok(JSON.stringify(b.read("decision-record", "go-live-practice-system-again")["reasons"]).includes("The second trial went well"));
}));
test("a system that waits for a person holds up no other, and its run touches no other", () => on(given(system("starting"), { "service-system": [system("starting"), { ...system("live", { live_since: BEFORE, trial: OLD }), id: "second-system" }] }), undefined, async (b) => {
  await b.run();
  assert.equal(b.asks(), "5.3.2.N2.N1");
  b.store(FAILING);
  await b.run("second-system");
  assert.deepEqual([b.is("second-system")["status"], b.is()["status"]], ["held", "starting"]);
  // The first system's own question is dropped, because there is nothing to try until its part works.
  await b.run();
  assert.deepEqual([b.is()["status"], b.asks()], ["held", null]);
}));
