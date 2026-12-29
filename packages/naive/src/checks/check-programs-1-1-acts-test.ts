// The five tasks of Strategy 1.1.1 and 1.1.2 that write a research synthesis or a pre-registration, held to the act each
// names (engine/program/acts.ts). A create leaves a record that is there as it stands and writes only the fields the task
// fills, an approval changes the status and nothing else, and each process writes only the syntheses it names, so neither
// can meet the other's. The runs are on an in-memory business; the last test asks the check's own rule about the two.
//   node packages/naive/src/checks/check-programs-1-1-acts-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../core/effect/fs.ts";
import { ModelFake } from "../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../core/effect/router-port.ts";
import { unorderedWriters } from "../engine/action-controls.ts";
import { has, process as programFor, type Activity, type Program } from "../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../engine/program/run.ts";
import { WebSearchFake } from "../engine/program/search.ts";
import { SourceReaderFake } from "../engine/program/sources.ts";
import { routes } from "../records/routes/routes.ts";
import { asWritten, typeOfPlace } from "./check-programs.ts";
import { NONE_FOUND, program as p111 } from "../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import { program as p112 } from "../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/program.ts";

const DIR = `${tmpdir()}/naive-check-programs-1-1-acts-test`;
type Fields = Readonly<Record<string, unknown>>;
/** One activity of a program alone, with one try, so an unmet check waits on a person at once. */
const alone = (p: Program, id: string, over: Partial<Activity> = {}): Program => programFor(p.element, { maxTries: 1, activities: { [id]: { ...p.activities[id]!, ...over } } });
/** The same activity with one person task that would also change the conclusion with its yes. */
const greedy = (p: Program, id: string, tid: string): Program => {
  const a = p.activities[id]!, t = a.tasks[tid]!;
  assert.equal(t.kind, "person");
  return programFor(p.element, { maxTries: 1, activities: { [id]: { ...a, entry: has("strategy/problem"), tasks: { [tid]: { ...t, confirm: { status: "approved", conclusion: "TEST ONLY changed by the yes" } } } } } });
};

/** Runs a program on an in-memory business, each question to the model answered by the prompt that asks it, and one yes where `yes` is set. Gives back the trace, what was asked of the model and every record left. */
const run = async (p: Program, files: Readonly<Record<string, Fields>>, answers: Readonly<Record<string, readonly (readonly Fields[])[]>>, yes = false) => {
  const asked: string[] = [], turns = new Map<string, number>(), at = (route: string) => `${DIR}/${route}.json`;
  const mem = MemoryFs(Object.fromEntries(Object.entries(files).map(([route, v]) => [at(route), JSON.stringify(v)])));
  const left = new Map<string, Fields>(Object.entries(files));
  useRouter((args: RouterArgs) => Effect.gen(function* () {
    left.set(args.route, args.input as Fields);
    yield* (yield* VentureFs).writeText(at(args.route), JSON.stringify(args.input));
    return { ok: true };
  }));
  const texts = Object.values(p.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) => t.kind === "generate" ? [[id, t.prompt.text] as const] : []));
  const model = ModelFake((ask) => {
    const said = ask.messages[0]?.content ?? "", id = texts.find(([, text]) => said.startsWith(text))?.[0] ?? "";
    asked.push(said);
    const n = turns.get(id) ?? 0, all = answers[id] ?? [[]];
    turns.set(id, n + 1);
    return { text: JSON.stringify(all[Math.min(n, all.length - 1)]), calls: [], usage: null, model: "fake" };
  });
  const rt = ManagedRuntime.make(programLayer(p, DIR, { fs: mem, model }, layerMemory, SourceReaderFake({}), undefined, WebSearchFake(() => [])));
  try {
    let trace: RunTrace = await rt.runPromise(runProgram(p, DIR));
    const first = trace;
    if (yes && trace.waitsOn?.startsWith("confirm/")) trace = await rt.runPromise(runProgram(p, DIR, { answer: { run: trace.run!, wait: trace.waitsOn, answer: "confirm", by: "test-person" } }));
    return { first, trace, asked, left, notes: trace.lines.map((l) => l.note).join("\n") };
  } finally { await rt.dispose(); }
};

const PROBLEM = { "strategy/problem": { id: "problem", statement: "TEST ONLY statement" }, "strategy/icp/test-only": { id: "test-only", who: "TEST ONLY who" } };
const synthesis = (id: string, more: Fields = {}): Fields => ({
  id, status: "in-review", question: "TEST ONLY question", findings: [{ id: "f1", statement: "TEST ONLY finding", confidence: "low", supported_by: ["r-01"] }], conclusion: "TEST ONLY conclusion", limitations: "TEST ONLY limits", ...more,
});
const at = (id: string) => `validation/research-syntheses/${id}`;

const FIND = alone(p111, "1.1.1.1");
test("1.1.1.1.N4 writes the fields it fills and its searches, and no field nobody asked it for", async () => {
  const { left } = await run(FIND, PROBLEM, { "1.1.1.1.N4": [[synthesis(NONE_FOUND, { informs: ["test-only-decision"], updated: "2026-12-01" })]] });
  const made = left.get(at(NONE_FOUND))!;
  assert.deepEqual(Object.keys(made).toSorted(), ["conclusion", "findings", "id", "limitations", "question", "searches", "status"]);
  assert.equal((made["searches"] as unknown[]).length, 1);
});

test("1.1.1.1.N4 makes only the synthesis of a search that found nobody, under its own name", async () => {
  const { left, notes } = await run(FIND, PROBLEM, { "1.1.1.1.N4": [[synthesis("needs-of-potters")]] });
  assert.equal(left.has(at("needs-of-potters")), false);
  assert.match(notes, /writes only a research-synthesis whose id begins with competitors-none-found/);
});

test("1.1.1.1.N4 leaves a finding a person approved as it stands, and nobody is asked about it again", async () => {
  const approved = synthesis(NONE_FOUND, { status: "approved", searches: [{ query: "TEST ONLY", where: "https://example.com", on: "2026-12-01", results: 0 }] });
  const { left, trace } = await run(FIND, { ...PROBLEM, [at(NONE_FOUND)]: approved }, { "1.1.1.1.N4": [[synthesis(NONE_FOUND, { conclusion: "TEST ONLY another" })]] });
  assert.deepEqual(left.get(at(NONE_FOUND)), approved);
  assert.equal(trace.outcome, "done");
});

const SURVEY = { ...PROBLEM, "validation/plan": { venture: "magnanimity", assumptions: [{ id: "pays", statement: "TEST ONLY", status: "open" }] }, "validation/interviews/r-01": { id: "r-01", consent: { given: true } } };
const ASSESS = alone(p112, "1.1.2.3", { entry: has("validation/interviews") });

for (const [p, id, tid, record] of [[p111, "1.1.1.1", "1.1.1.1.N5", NONE_FOUND], [p112, "1.1.2.3", "1.1.2.3.N2", "needs-first"]] as const) {
  test(`${tid} changes the status and is refused any other field`, async () => {
    const stands = synthesis(record), files = { ...SURVEY, [at(record)]: stands };
    const { left, notes, first } = await run(greedy(p, id, tid), files, {}, true);
    assert.match(first.waitsOn ?? "", /^confirm\//);
    assert.deepEqual(left.get(at(record)), stands);
    assert.match(notes, /the task owns status of research-synthesis and changed conclusion/);
  });
}

test("1.1.2.1.N2 makes a pre-registration that is not there, names nobody as having registered it, and writes over none that is", async () => {
  const mine = { id: "needs-first", status: "draft", thesis: { statement: "TEST ONLY a person wrote this" } };
  const draft = (id: string) => ({ id, status: "draft", title: "TEST ONLY", thesis: { statement: "TEST ONLY the model wrote this" }, registered_by: "test-person", registered_at: "2026-12-01T09:00:00Z" });
  const { left, asked } = await run(alone(p112, "1.1.2.1"), { ...SURVEY, "strategy/pre-registration/needs-first": mine }, { "1.1.2.1.N2": [[draft("second-test")], [draft("needs-first"), draft("needs-second")]] });
  assert.deepEqual(left.get("strategy/pre-registration/needs-first"), mine);
  assert.ok(asked.some((x) => /Your last answer was refused: .*second-test does not/.test(x)), "a name that is not this process's goes back to the model");
  assert.equal(left.has("strategy/pre-registration/second-test"), false);
  assert.deepEqual(left.get("strategy/pre-registration/needs-second"), { id: "needs-second", status: "draft", title: "TEST ONLY", thesis: { statement: "TEST ONLY the model wrote this" } });
});

test("1.1.2.3.N1 names its synthesis as this process's own: another name goes back to the model with the reason", async () => {
  const { left, asked, trace } = await run(ASSESS, SURVEY, { "1.1.2.3.N1": [[synthesis(NONE_FOUND)], [synthesis("needs-of-potters", { informs: ["test-only-decision"] })]] }, true);
  assert.equal(left.has(at(NONE_FOUND)), false);
  assert.ok(asked.some((x) => /Your last answer was refused: .*competitors-none-found does not/.test(x)));
  assert.deepEqual(left.get(at("needs-of-potters")), { ...synthesis("needs-of-potters"), status: "approved" });
  assert.equal(trace.outcome, "done");
});

test("1.1.2.3.N2 asks about this process's syntheses and never about one another process wrote", async () => {
  const { first, notes } = await run(ASSESS, { ...SURVEY, [at(NONE_FOUND)]: synthesis(NONE_FOUND), [at("technology-watch")]: synthesis("technology-watch") }, {});
  assert.doesNotMatch(first.waitsOn ?? "", /^confirm\//);
  assert.match(notes, /nothing of validation\/research-syntheses to confirm/);
});

test("with the order between them taken away, 1.1.1 and 1.1.2 still never meet on a research synthesis, and 1.1.2 only makes pre-registrations", () => {
  const table = routes(), programs = new Map([...asWritten([p111, p112], (place) => typeOfPlace(table, place))].map(([id, p]) => [id, { ...p, after: new Set<string>(), listens: new Set<string>() }]));
  assert.ok(!unorderedWriters(programs, ["1.1.1", "1.1.2"]).some((r) => r.record === "research-synthesis"));
  assert.ok(programs.get("1.1.2")!.creates.has("pre-registration"));
});
