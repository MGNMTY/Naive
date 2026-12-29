// When something a record rests on changes after the record was handed on (EE-654): the process that made it asks for a
// change, and the one later process does the work and closes the request itself, or the owner is asked. Every run goes
// through the real router, in a folder. The model is a stand-in.
//   node packages/naive/src/engine/program/change-after-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import type { QuestionFile } from "../../core/judge-questions.ts";
import { validateValue } from "../../records/validate.ts";
import { Request } from "../../records/types/request.record.ts";
import { Service } from "../../records/types/service.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { allows, modify, placeOf } from "./acts.ts";
import { due, type DueProgram } from "../due.ts";
import { asksForChange, changeAsked, changeSaidAgain, closesChange, closesChanges, openChanges, ownerLooks } from "./change-after.ts";
import { activity, process as program, task, type Program, type Rec, type Task } from "./program.ts";
import { requestIdFor, wantIn } from "./request-id.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
const { call } = (await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"))) as { call: (_args: Record<string, unknown>) => Promise<{ readonly ok: boolean }> };

const S = placeOf(Service), R = placeOf(Request), always = { says: "always", reads: [], holds: () => true }, looked = { says: "TEST its work was tried", reads: [], check: () => ({ ok: true, why: "TEST" }) };
const CHANGE = "wants-service--service--p-1--for-changed-since";
type V = Record<string, unknown>;

const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-change-after-"));
  const at = (place: string, id: string): string => join(dir, place, `${id}.json`);
  const put = (file: string, v: unknown): void => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(v)); };
  put(join(dir, "venture.json"), { id: "test-business", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const service = (id: string, v: V): void => put(at(S, id), { id, status: "active", name: `TEST ${id}`, description: "TEST", ...v });
  service("p-1", { description: "TEST made for aim one" });
  service("p-2", { name: "aim one", status: "proposed" });
  const read = (place: string, id: string): V | null => existsSync(at(place, id)) ? JSON.parse(readFileSync(at(place, id), "utf8")) as V : null;
  return {
    dir, service, read, put: (place: string, id: string, v: V) => put(at(place, id), v),
    /** A person's yes to the change of a service in use, which the door holds for them: the draft goes live. */
    yes: (): void => { const held = join(dir, `_drafts/${S.replaceAll("/", "__")}__p-1.json.draft`); writeFileSync(at(S, "p-1"), readFileSync(held, "utf8")); rmSync(held); },
    requests: () => existsSync(join(dir, R)) ? readdirSync(join(dir, R)).map((f) => f.replace(".json", "")).sort() : [],
    run: async (p: Program, answer: (_asked: string) => unknown = () => assert.fail("no model is asked"), opts: { readonly subject?: string; readonly answer?: { readonly answer: "confirm" | "reject"; readonly by: string } } = {}): Promise<RunTrace> => {
      const model = ModelFake((a: { messages: readonly { content: string }[] }) => ({ text: JSON.stringify(answer(a.messages.map((m) => m.content).join("\n"))), calls: [], usage: null, model: "stand-in" }));
      const rt = ManagedRuntime.make(programLayer(p, dir, { model }, layerMemory));
      try {
        const first = await rt.runPromise(runProgram(p, dir, opts.subject ? { subject: opts.subject } : {}));
        return opts.answer ? await rt.runPromise(runProgram(p, dir, { answer: { ...opts.answer, run: first.run!, wait: first.waitsOn! } })) : first;
      } finally { await rt.dispose(); }
    },
  };
};
const only = (id: string, tasks: Readonly<Record<string, Task>>): Program => program({ id, level: 3 }, { activities: { [`${id}.N1`]: activity({ title: "Work", entry: always, exit: looked, tasks }) } });

/** The maker: a service it made says which aim it was made for, and that aim is the name of p-2. */
const moved = (r: Rec, f: { readonly records: ReadonlyMap<string, readonly Rec[]> }, last: Rec | null) => {
  const aim = String((f.records.get(S) ?? []).find((x) => x.id === "p-2")!.value["name"]);
  return r.id !== "p-1" || String((last ?? r).value[last ? "about" : "description"]).includes(aim) ? [] : [{ type: Service, id: "p-2", now: `its name is ${aim}` }];
};
const asks = asksForChange(Service, { activity: "8.2.2.N1", from: 1, mine: { field: "status", is: ["proposed"] }, moved });
const maker = only("8.2.2", asks);
const owned = only("8.2.2", { ...asks, "8.2.2.N1.N3": ownerLooks(Service) });

/** The later process: it writes the aim there is now, for each service a change was asked for. */
const work = (over: { readonly refuse?: boolean } = {}) => task.worker.generate({
  title: "Look at it again", act: modify(Service, ["description"], { while: { field: "status", is: ["active"] } }), fills: ["id", "description"], reads: [Service], mayRead: [Request], prompt: { id: "l", text: "Look again" },
  each: (f) => openChanges(Service, f).map(({ request, about }) => ({ about, inputs: { request: [request.value] } })), ...(over.refuse ? { refuse: () => "TEST this will not do" } : {}),
});
const later = (over: { readonly refuse?: boolean } = {}): Program => only("8.2.3", { "8.2.3.N1.N1": work(over), "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") });
const words = (asked: string): unknown => [{ id: "p-1", description: `TEST made for ${/its name is ([a-z ]+)/.exec(asked)![1]}` }];

test("a second request about one record, once the first is settled, has a number, and the name still says what is wanted", () => {
  const on = (nth: number) => ({ type: Service, id: "p-1", for: "changed-since", nth }) as const;
  assert.equal(requestIdFor(Service, { type: Service, id: "p-1", for: "changed-since" }), CHANGE);
  assert.equal(requestIdFor(Service, on(1)), CHANGE);
  assert.equal(requestIdFor(Service, on(2)), `${CHANGE}--2`);
  assert.deepEqual(wantIn(`${CHANGE}--2`), { wants: "service", about: { type: "service", id: "p-1", for: "changed-since", nth: 2 } });
  assert.deepEqual(wantIn(CHANGE), { wants: "service", about: { type: "service", id: "p-1", for: "changed-since" } });
  for (const bad of [0, -1, 1.5]) assert.throws(() => requestIdFor(Service, on(bad)), /number/);
  assert.throws(() => requestIdFor(Service, { type: Service, id: "p-1", nth: 2 }), /only a request for a change/);
  for (const text of ["--1", "--0", "--02", "--x"]) assert.equal(wantIn(CHANGE + text), null, text);
});

test("only a request for a change may be answered by Naive's own code, and every other one still waits for a person", async () => {
  const value = (id: string, status: string) => ({ id, wants: "service", about: "TEST", from: "8.2.2", status }), fits = (id: string): boolean => validateValue("request.schema.json", value(id, "answered")).status === 0;
  assert.equal(fits(CHANGE), true);
  assert.equal(fits(`${CHANGE}--2`), true);
  for (const id of ["wants-service", "wants-service--service--p-1", "wants-service--service--p-1--for-advice", "wants-service--service--p-1--for-changed-since-2"]) assert.equal(fits(id), false, id);
  const b = business(), id = "wants-service--service--p-1";
  b.put(R, id, value(id, "requested"));
  const closes = only("8.2.3", { "8.2.3.N1.N1": task.code.compute({ title: "Close it", act: modify(Request, ["status"]), reads: [Request], compute: () => [{ id, value: value(id, "approved") }] }) });
  await b.run(closes);
  assert.equal(b.read(R, id)!["status"], "requested", "a person still grants a request");
});
test("an agent that is not Naive's own code can't close one", async () => {
  const b = business(), v = { id: CHANGE, wants: "service", about: "TEST", from: "8.2.2", status: "requested" };
  b.put(R, CHANGE, v);
  await call({ venture: `./${basename(b.dir)}`, workspace: dirname(b.dir), route: `${R}/${CHANGE}`, action: "write", input: { ...v, status: "answered" }, actor: "agent", actor_id: "test-agent", via: "cli" });
  assert.equal(b.read(R, CHANGE)!["status"], "requested");
});

test("nothing is asked while nothing changed, or while the record is still the maker's own", async () => {
  const b = business();
  await b.run(maker);
  assert.deepEqual(b.requests(), []);
  b.service("p-2", { name: "aim two", status: "proposed" }); b.service("p-1", { description: "TEST made for aim one", status: "proposed" });
  await b.run(maker);
  assert.deepEqual(b.requests(), []);
});
test("a change after the hand-over is asked for once, in words code wrote, and the record is left as it stands", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" });
  await b.run(maker); await b.run(maker);
  assert.deepEqual(b.requests(), [CHANGE]);
  const r = b.read(R, CHANGE)!;
  assert.deepEqual([r["wants"], r["from"], r["status"], r["basis"]], ["service", "8.2.2", "requested", ["service/p-1", "service/p-2"]]);
  assert.match(String(r["about"]), /service p-1 .*service p-2 \(its name is aim two\)/);
  assert.equal(b.read(S, "p-1")!["description"], "TEST made for aim one");
});
test("a second change while the request is open is said in the same request", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  b.service("p-2", { name: "aim three", status: "proposed" }); await b.run(maker);
  assert.deepEqual(b.requests(), [CHANGE]);
  assert.match(String(b.read(R, CHANGE)!["about"]), /aim three/);
});

test("the later process does the work and closes the request itself", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  await b.run(later(), words);
  assert.equal(b.read(R, CHANGE)!["status"], "requested", "the change waits for a person's yes, and the request with it");
  b.yes();
  const t = await b.run(later(), words);
  assert.equal(b.read(S, "p-1")!["description"], "TEST made for aim two");
  assert.deepEqual([t.outcome, b.read(R, CHANGE)!["status"]], ["done", "answered"]);
});
test("it closes a request too when it looked and nothing had to change", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  await b.run(later(), () => [{ id: "p-1", description: "TEST made for aim one" }]);
  assert.deepEqual([b.read(S, "p-1")!["description"], b.read(R, CHANGE)!["status"]], ["TEST made for aim one", "answered"]);
});
test("a request stays open while its work was refused, and the next run does it", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  await b.run(later({ refuse: true }), words);
  assert.equal(b.read(R, CHANGE)!["status"], "requested");
  await b.run(later(), () => [{ id: "p-1", description: "TEST made for aim one" }]);
  assert.equal(b.read(R, CHANGE)!["status"], "answered");
});
test("a request that was worded again while the work was under way is not closed on the older words", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  const stale = b.read(R, CHANGE)!;
  let n = 0;
  await b.run(later(), (asked) => { if (n++ === 0) b.put(R, CHANGE, { ...stale, about: "TEST its name is aim three" }); return [{ id: "p-1", description: "TEST made for aim one" }]; });
  assert.deepEqual([b.read(R, CHANGE)!["status"], b.read(R, CHANGE)!["about"]], ["requested", "TEST its name is aim three"]);
  await b.run(later(), words); b.yes(); await b.run(later(), words);
  assert.deepEqual([b.read(S, "p-1")!["description"], b.read(R, CHANGE)!["status"]], ["TEST made for aim three", "answered"]);
});
test("a request that came while the work was under way stays open when the run goes back for a new record, and the next run does its work", async () => {
  const b = business(), named = (id: string): string => CHANGE.replace("p-1", id), about: string[] = [], ids = ["p-1", "p-3", "p-4"];
  b.service("p-3", { description: "TEST made for aim one" });
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  const same = (asked: string): unknown => {
    const id = ids.find((x) => asked.includes(`whose id is "${x}"`))!;
    if (about.push(id) === 1) { b.service("p-4", { description: "TEST made for aim one" }); for (const x of ["p-3", "p-4"]) b.put(R, named(x), { ...b.read(R, CHANGE)!, id: named(x), about: "TEST its name is aim two" }); }
    return [{ id, description: "TEST made for aim one" }];
  };
  await b.run(later(), same);
  assert.deepEqual([about, b.read(R, CHANGE)!["status"], b.read(R, named("p-3"))!["status"]], [["p-1", "p-4"], "answered", "requested"]);
  await b.run(later(), same);
  assert.deepEqual([about.includes("p-3"), ...ids.map((x) => b.read(R, named(x))!["status"])], [true, "answered", "answered", "answered"]);
});
test("a request stays open while one record of the answer was left out", async () => {
  const b = business();
  b.service("p-3", { description: "TEST made for aim one" });
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  const { each: _each, ...whole } = work();
  const once = (refuse: boolean): Program => only("8.2.3", { "8.2.3.N1.N1": { ...whole, ...(refuse ? { refuse: (d: Rec) => d.id === "p-1" ? "TEST this will not do" : null } : {}) }, "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") });
  const both = (): unknown => ["p-1", "p-3"].map((id) => ({ id, description: "TEST made for aim one" }));
  await b.run(once(true), both);
  assert.equal(b.read(R, CHANGE)!["status"], "requested");
  await b.run(once(false), both);
  assert.equal(b.read(R, CHANGE)!["status"], "answered");
});
test("a request stays open when the model leaves its record out of the answer, at once or after a refusal", async () => {
  for (const whole of [false, true]) {
    const b = business(), { each: _each, ...all } = work();
    b.service("p-3", { description: "TEST made for aim one" });
    b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
    const once = (refuse: boolean): Program => only("8.2.3", { "8.2.3.N1.N1": { ...(whole ? all : work()), ...(refuse ? { refuse: (d: Rec) => d.id === "p-1" ? "TEST this will not do" : null } : {}) }, "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") });
    const one = { id: "p-1", description: "TEST made for aim one" }, other = { id: "p-3", description: "TEST made for aim one" };
    await b.run(once(false), () => whole ? [other] : []);
    assert.equal(b.read(R, CHANGE)!["status"], "requested");
    let n = 0;
    await b.run(once(true), () => n++ === 0 ? [one] : whole ? [other] : []);
    assert.equal(b.read(R, CHANGE)!["status"], "requested");
    await b.run(once(false), () => [one]);
    assert.equal(b.read(R, CHANGE)!["status"], "answered");
  }
});
test("a request stays open when the work passes its record over", async () => {
  const b = business(), judge = (only: boolean): Task => task.worker.label({
    title: "Look at it again", reads: [Service], mayRead: [Request], act: modify(Service, ["description"], { while: { field: "status", is: ["active"] } }), site: { site: "test-look-again", line: { yes: 0.7 }, questions: {} } as unknown as QuestionFile, owns: ["description"], only: () => only,
    ask: () => ({ state: {}, questions: {} }), settle: (r) => ({ value: r.value, verdict: "settled", why: "TEST" }), decide: (r) => ({ value: r.value, verdict: "settled", why: "TEST" }),
  });
  const does = (t: Task): Program => only("8.2.3", { "8.2.3.N1.N1": t, "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") });
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  for (const t of [{ ...work(), each: () => [] }, judge(false)]) { await b.run(does(t)); assert.equal(b.read(R, CHANGE)!["status"], "requested"); }
  await b.run(does(judge(true)));
  assert.equal(b.read(R, CHANGE)!["status"], "answered");
});
test("a run for one record closes no request about another", async () => {
  const b = business(), OTHER = CHANGE.replace("p-1", "p-3"), about: string[] = [];
  b.service("p-3", { description: "TEST made for aim one" });
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  const r = b.read(R, CHANGE)!;
  b.put(R, CHANGE, { ...r, basis: ["service/p-1", "service/p-3"] }); b.put(R, OTHER, { ...r, id: OTHER, basis: ["service/p-3"] });
  const each = program({ id: "8.2.3", level: 3 }, { subject: Service, activities: { "8.2.3.N1": activity({ title: "Work", entry: always, exit: looked, tasks: { "8.2.3.N1.N1": work(), "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") } }) } });
  await b.run(each, (asked) => { const id = /whose id is "([^"]+)"/.exec(asked)![1]!; about.push(id); return [{ id, description: "TEST made for aim one" }]; }, { subject: "p-3" });
  assert.deepEqual([about, b.read(R, OTHER)!["status"], b.read(R, CHANGE)!["status"]], [["p-3"], "answered", "requested"]);
});
test("a run for one supplier closes no request about another supplier's record, whether code or a model does the work", async () => {
  const code = task.code.compute({ title: "Look at it again", act: modify(Service, ["description"], { while: { field: "status", is: ["active"] } }), reads: [Service, Request], compute: (f) => (f.records.get(S) ?? []).map((r) => ({ id: r.id, value: r.value })) });
  for (const t of [code, work()]) {
    const b = business(), OTHER = CHANGE.replace("p-1", "p-3"), v = (id: string, basis: string): V => ({ id, wants: "service", about: "TEST its name is aim one", from: "8.2.2", status: "requested", basis: [basis, "supplier/s-2"] });
    for (const [id, supplier] of [["p-1", "s-1"], ["p-3", "s-2"]] as const) { b.service(id, { description: "TEST made for aim one", supplier }); b.put(placeOf(Supplier), supplier, { id: supplier, name: `TEST ${supplier}`, status: "active" }); }
    b.put(R, CHANGE, v(CHANGE, "service/p-1")); b.put(R, OTHER, v(OTHER, "service/p-3"));
    const p = program({ id: "8.2.3", level: 3 }, { subject: Supplier, activities: { "8.2.3.N1": activity({ title: "Work", entry: always, exit: looked, tasks: { "8.2.3.N1.N1": t, "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") } }) } });
    await b.run(p, () => [{ id: "p-3", description: "TEST made for aim one" }], { subject: "s-2" });
    assert.deepEqual([b.read(R, OTHER)!["status"], b.read(R, CHANGE)!["status"]], ["answered", "requested"], t.kind);
  }
});
test("a request stays open while the judge its work asks gave no answer", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
  const labels = (settled: boolean): Program => only("8.2.3", { "8.2.3.N1.N1": task.worker.label({
    title: "Look at it again", reads: [Service], mayRead: [Request], act: modify(Service, ["description"], { while: { field: "status", is: ["active"] } }), site: { site: "test-look-again", line: { yes: 0.7 }, questions: {} } as unknown as QuestionFile, owns: ["description"], only: (r) => r.id === "p-1",
    ask: () => ({ state: {}, questions: {} }), ...(settled ? { settle: (r: Rec) => ({ value: r.value, verdict: "settled", why: "TEST" }) } : {}), decide: (r) => ({ value: r.value, verdict: "person", why: "TEST" }),
  }), "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1") });
  await b.run(labels(false));
  assert.equal(b.read(R, CHANGE)!["status"], "requested");
  await b.run(labels(true));
  assert.equal(b.read(R, CHANGE)!["status"], "answered");
});
test("the later process starts when a change is asked for, and again when the open request says a further one", () => {
  const start = (t: ReturnType<typeof changeAsked>): DueProgram["triggers"][number] => { assert.ok(t.kind === "record-state"); const { type, ...rest } = t; return { ...rest, type: placeOf(type) } as DueProgram["triggers"][number]; };
  const key = "service-delivery/later", route = `${R}/${CHANGE}`, now = "2026-06-15T00:00:00.000Z";
  const runs = [{ workflow: key, at: "2026-06-10T00:00:00.000Z", outcome: "done" as const, by: "TEST", run: "r1" }];
  const status = (triggers: DueProgram["triggers"], write: { readonly reached: readonly string[]; readonly changed?: readonly string[] }) => due([{ key, function: "service-delivery", title: "TEST", triggers }], runs, [{ route, at: "2026-06-11T00:00:00.000Z", ...write }], now)[0]!.status;
  const both = [start(changeAsked(Service)), start(changeSaidAgain(Service))], raised = { reached: ["created", "requested"] }, reworded = { reached: [], changed: ["about", "basis"] };
  assert.equal(status(both, raised), "due");
  assert.equal(status(both, reworded), "due");
  assert.equal(status([both[0]!], reworded), "not-due", "the first start alone misses the further change");
  assert.equal(status(both, { reached: ["answered"], changed: ["status"] }), "not-due", "its own answer starts nothing");
});
test("the write that closes it is refused when the words changed since they were read", () => {
  const was = { id: CHANGE, about: "TEST newer", basis: ["service/p-1"], status: "requested" }, read = { ...was, about: "TEST older" };
  assert.deepEqual(allows(closesChange(Service), was, { ...was, status: "answered" }, was), { go: "write" });
  const no = allows(closesChange(Service), was, { ...was, status: "answered" }, read);
  assert.match(no.go === "refuse" ? no.why : "", /about changed since the task read request/);
});
test("a change after an answer is asked for again under the next number, whoever settled the one before", async () => {
  for (const settled of ["answered", "rejected", "withdrawn"]) {
    const b = business();
    b.service("p-2", { name: "aim two", status: "proposed" }); await b.run(maker);
    b.put(R, CHANGE, { ...b.read(R, CHANGE)!, status: settled }); await b.run(maker);
    assert.deepEqual(b.requests(), [CHANGE], `${settled}: nothing new changed, so nothing is asked`);
    b.service("p-2", { name: "aim three", status: "proposed" }); await b.run(maker);
    assert.deepEqual(b.requests(), [CHANGE, `${CHANGE}--2`], settled);
    assert.equal(b.read(R, CHANGE)!["status"], settled);
  }
});
test("where no later process changes the record, its owner is asked, and their yes closes the request", async () => {
  const b = business();
  b.service("p-2", { name: "aim two", status: "proposed" });
  const t = await b.run(owned);
  assert.equal(t.outcome, "waiting");
  assert.match(t.lines.map((l) => l.note ?? "").join("\n"), /changed after it was handed on/);
  assert.equal(b.read(R, CHANGE)!["status"], "requested", "nobody answers for the owner");
  const c = business();
  c.service("p-2", { name: "aim two", status: "proposed" });
  await c.run(owned, undefined, { answer: { answer: "confirm", by: "ana" } });
  assert.equal(c.read(R, CHANGE)!["status"], "answered");
});
test("a process that names its own records asks about those, and one that names them answers those alone", async () => {
  const b = business(), OTHER = "wants-service--service--q-1--for-changed-since";
  b.service("q-1", { description: "TEST made for aim one" }); b.service("p-2", { name: "aim two", status: "proposed" });
  const any = (r: Rec, f: Parameters<typeof moved>[1], last: Rec | null) => r.id === "p-2" ? [] : moved({ ...r, id: "p-1" }, f, last);
  const say = (ids?: readonly [string, ...string[]]) => only("8.2.2", asksForChange(Service, { activity: "8.2.2.N1", from: 1, ...(ids ? { ids } : {}), mine: { field: "status", is: ["proposed"] }, moved: any }));
  await b.run(say(["q-"]));
  assert.deepEqual(b.requests(), [OTHER]);
  await b.run(say());
  assert.deepEqual(b.requests(), [CHANGE, OTHER]);
  const own = only("8.2.3", { "8.2.3.N1.N1": task.code.compute({ title: "Look", act: modify(Service, ["description"]), reads: [Service], mayRead: [Request], compute: (f) => { assert.deepEqual(openChanges(Service, f, ["q-"]).map((x) => x.about), ["q-1"]); return []; } }), "8.2.3.N1.N2": closesChanges(Service, "8.2.3.N1.N1", ["q-"]) });
  // The step reads the requests, as the check asks of it.
  const step = own.activities["8.2.3.N1"]!.tasks["8.2.3.N1.N1"]!; assert.ok("reads" in step && step.reads.includes(R));
  await b.run(own);
  assert.deepEqual([b.read(R, OTHER)?.["status"], b.read(R, CHANGE)?.["status"]], ["answered", "requested"]);
  assert.deepEqual(changeAsked(Service, ["q-"]), { kind: "record-state", type: Request, state: "requested", where: {}, ids: ["wants-service--service--q-"] });
});
test("the later process waits only for changes to its own type", () => {
  const t = changeAsked(Service);
  assert.deepEqual(t.kind === "record-state" ? [t.type.id, t.state, t.ids] : [], ["request", "requested", ["wants-service--service--"]]);
});
