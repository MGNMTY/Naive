// Who changed the older input, what a person was shown, and what a handoff rests on beside its page (./behind.ts, docs/
// master/B15-programs/run-lifecycle.md 8.2), on the real runner, the real door and a folder. The person is played by the
// test, and no model is asked.
//   node packages/naive/src/engine/program/behind-who-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { ModelFake } from "../../core/effect/model.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Handoff } from "../../records/types/handoff.record.ts";
import { Project } from "../../records/types/project.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { versionOf } from "../../store/records.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, process as program, task, type Behind, type Facts, type Program, type Task } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier), HANDOFFS = placeOf(Handoff), REQUESTS = placeOf(Request), SET_UP = "13.2.3.1";
type Value = Readonly<Record<string, unknown>>;
const records = (f: Facts, place: string) => f.records.get(place) ?? [];
/** What the first task of the last run was told, and what it says after a run that asked nothing. */
let told: readonly Behind[] | undefined;
const look = task.code.compute({ title: "Look", act: create(Project), reads: [Supplier], compute: (f) => { told = f.behind; return []; } });
const nameNow = (f: Facts): string => `TEST ONLY: ${String(records(f, SUPPLIERS)[0]?.value["name"] ?? "nobody")}`;
const isOld = (f: Facts, id: string): boolean => f.behind?.some((b) => b.place === PROJECTS && b.id === id && b.redone !== true) === true;
/** Sets the project up from the supplier, once. */
const setUp = task.code.compute({ title: "Set the project up", act: create(Project), reads: [Supplier], compute: (f) => records(f, PROJECTS).length ? [] : [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: nameNow(f), sponsor: "nobody yet" } }] });
/** Works its purpose out again whenever it rests on an older supplier. */
const again = task.code.compute({ title: "Bring its purpose up to date", act: modify(Project, ["purpose"]), reads: [Supplier, Project], compute: (f) => records(f, PROJECTS).filter((r) => isOld(f, r.id)).map((r) => ({ id: r.id, value: { ...r.value, purpose: nameNow(f) } })) });
/** Asks who answers for the project, once, with the supplier beside the question. */
const sponsor = task.person({ title: "Say who answers for it", act: modify(Project, ["sponsor"]), reads: [Project], mayRead: [Supplier], asks: { id: "sponsor", text: "Who answers for this project?" }, fill: ["sponsor"], confirm: () => ({}), only: (r) => r.value["sponsor"] === "nobody yet" });
/** An agent's change to what a person said waits for a yes. */
const agree = task.person({ title: "Agree to the new purpose", act: modify(Project, ["purpose"]), reads: [Project], asks: { id: "purpose", text: "Is this what it is for?" }, confirm: {}, only: (r) => r.held !== undefined });
const process = (...tasks: readonly Task[]): Program => program({ id: "13.2.3", level: 3 }, { maxTries: 1, behind: true, activities: {
  [SET_UP]: activity({ title: "Set up a project", entry: { says: "always", reads: [], holds: () => true }, exit: { says: "it looked", reads: [], check: () => ({ ok: true, why: "it looked" }) }, tasks: Object.fromEntries([look, ...tasks].map((t, n) => [`${SET_UP}.N${n + 1}`, t])) }),
} });

const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-behind-who-")), at = (rel: string) => ventureFile(dir, rel);
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), JSON.stringify(v)); };
  const get = (rel: string): Value => JSON.parse(readFileSync(at(rel), "utf8")) as Value;
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  const supplier = (name: string): string => { const v = { id: "sup-1", name, status: "approved" }; put(`${SUPPLIERS}/sup-1.json`, v); return versionOf(v); };
  // Each call is a program of its own that starts and ends, as each command a founder gives is.
  const run = async (p: Program, answered?: RunTrace, fill?: Value): Promise<RunTrace> => {
    told = undefined;
    const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => ({ text: "", calls: [], usage: null, model: "stand-in" })) }));
    const answer = answered && { answer: "confirm" as const, ...(fill ? { fill } : {}), run: answered.run!, wait: String(answered.waitsOn), by: "ana" };
    try { return await rt.runPromise(runProgram(p, dir, answer ? { answer } : {})); } finally { await rt.dispose(); }
  };
  const done = async (p: Program, answered?: RunTrace, fill?: Value): Promise<void> => { const t = await run(p, answered, fill); assert.equal(t.outcome, "done", t.lines.map((l) => l.note).join("\n")); };
  /** A project somebody set up by hand. */
  const project = (): void => { put(`${PROJECTS}/boxes.json`, { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY", sponsor: "nobody yet" }); };
  return { put, get, supplier, project, run, done, log: () => readFileSync(at("provenance.jsonl"), "utf8") };
};
const entry = { place: PROJECTS, id: "boxes", element: SET_UP, record: SUPPLIERS, input: "sup-1" };

test("an input the activity changed itself names that activity, and one that somebody changed after it names nobody", async () => {
  const b = business(); b.supplier("Boxes Ltd");
  const p = process(setUp,
    task.code.compute({ title: "Ask for a shelf", act: create(Request), reads: [Project], compute: (f) => records(f, REQUESTS).length ? [] : [{ id: "shelf", value: { id: "shelf", wants: "shelf", about: "TEST ONLY", from: "13.2.3", status: "requested" } }] }),
    task.code.compute({ title: "Say who runs it", act: modify(Project, ["manager"]), reads: [Request], compute: (f) => records(f, PROJECTS).filter((r) => r.value["manager"] === undefined).map((r) => ({ id: r.id, value: { ...r.value, manager: "ben" } })) }));
  await b.done(p);
  const { manager, ...before } = b.get(`${PROJECTS}/boxes.json`), after = { ...before, manager }, shelf = { place: REQUESTS, id: "shelf", element: SET_UP, record: PROJECTS, input: "boxes", read: versionOf(before) };
  assert.equal(manager, "ben");
  await b.done(p);
  assert.deepEqual(told, [{ ...shelf, now: versionOf(after), by: SET_UP }]);
  const moved = { ...after, manager: "ana" };
  b.put(`${PROJECTS}/boxes.json`, moved);
  await b.done(p);
  assert.deepEqual(told, [{ ...shelf, now: versionOf(moved) }]);
});

test("what a person filled in rests on the records their task names beside it", async () => {
  const b = business(), read = b.supplier("Boxes Ltd"), p = process(sponsor); b.project();
  await b.done(p, await b.run(p), { sponsor: "ana" });
  assert.equal(b.get(`${PROJECTS}/boxes.json`)["sponsor"], "ana");
  await b.done(p);
  assert.deepEqual(told, []);
  const now = b.supplier("Crates Ltd");
  await b.done(p);
  assert.deepEqual(told, [{ ...entry, read, now }]);
});

test("an answer rests on what stood when the person was asked, not on what changed before they answered", async () => {
  const b = business(), read = b.supplier("Boxes Ltd"), p = process(sponsor); b.project();
  const asked = await b.run(p), now = b.supplier("Crates Ltd");
  await b.done(p, asked, { sponsor: "ana" });
  await b.done(p);
  assert.deepEqual(told, [{ ...entry, read, now }]);
});

test("a neighbour of the record they answer for counts as it stood when the person was asked", async () => {
  const b = business(), p = process(sponsor); b.supplier("Boxes Ltd"); b.project();
  const neighbour = (purpose: string): string => { const v = { id: "crates", name: "TEST crates", purpose, sponsor: "ben" }; b.put(`${PROJECTS}/crates.json`, v); return versionOf(v); };
  const read = neighbour("TEST ONLY"), asked = await b.run(p), now = neighbour("TEST ONLY: changed");
  await b.done(p, asked, { sponsor: "ana" });
  await b.done(p);
  assert.deepEqual(told, [{ ...entry, record: PROJECTS, input: "crates", read, now }]);
});

test("a person's answer does not hide that a step worked from an older input", async () => {
  const b = business(), read = b.supplier("Boxes Ltd");
  await b.done(process(setUp));
  const now = b.supplier("Crates Ltd"), p = process(setUp, sponsor);
  await b.done(p, await b.run(p), { sponsor: "ana" });
  await b.done(p);
  assert.deepEqual(told, [{ ...entry, read, now }]);
});

test("a step that is worked out again does not hide that a person's words rest on the older input, and the entry says it was", async () => {
  const b = business(), read = b.supplier("Boxes Ltd"), p = process(setUp, again, agree, sponsor);
  await b.done(p, await b.run(p), { sponsor: "ana" });
  const now = b.supplier("Crates Ltd");
  const asked = await b.run(p);
  assert.deepEqual(told, [{ ...entry, read, now }]);
  await b.done(p, asked);
  assert.deepEqual([b.get(`${PROJECTS}/boxes.json`)["purpose"], b.get(`${PROJECTS}/boxes.json`)["sponsor"]], ["TEST ONLY: Crates Ltd", "ana"]);
  await b.done(p);
  assert.deepEqual(told, [{ ...entry, read, now, redone: true }]);
});

test("once the work is done again and the person has said yes again, nothing is shown", async () => {
  const b = business(), asksAgain = { ...sponsor, only: (r: { readonly id: string; readonly value: Value }, f: Facts) => r.value["sponsor"] === "nobody yet" || f.behind?.some((x) => x.place === PROJECTS && x.id === r.id && x.redone === true) === true };
  b.supplier("Boxes Ltd");
  const p = process(setUp, again, agree, asksAgain);
  await b.done(p, await b.run(p), { sponsor: "ana" });
  b.supplier("Crates Ltd");
  const sponsorAsked = await b.run(p, await b.run(p));
  assert.equal(sponsorAsked.outcome, "waiting", sponsorAsked.lines.map((l) => l.note).join("\n"));
  await b.done(p, sponsorAsked, { sponsor: "ben" });
  assert.deepEqual([b.get(`${PROJECTS}/boxes.json`)["purpose"], b.get(`${PROJECTS}/boxes.json`)["sponsor"]], ["TEST ONLY: Crates Ltd", "ben"]);
  await b.done(p);
  assert.deepEqual(told, []);
});

test("a handoff rests on what it was written from, though its page is written after it", async () => {
  const b = business(), read = b.supplier("Boxes Ltd"), p = process(task.code.compute({ title: "Hand the work out", act: create(Handoff), reads: [Supplier], compute: (f) => records(f, HANDOFFS).length ? [] : [{ id: "h-1", value: {
    id: "h-1", title: "TEST boxes", venture: "acme", role: "builder", brief: "h-1.md", brief_text: `# ${nameNow(f)}`, decision_classes: ["other"], done_criteria: [{ id: "there", kind: "review", check: "TEST ONLY", reviewer: "architect" }], status: "draft", attempts: 0, max_attempts: 1, run_cap: "1h",
  } }] }));
  await b.done(p);
  assert.match(b.log(), /"entity":"[^"]*h-1\.md"/, "its page was written and logged");
  const now = b.supplier("Crates Ltd");
  await b.done(p);
  assert.deepEqual(told, [{ ...entry, place: HANDOFFS, id: "h-1", read, now }]);
});
