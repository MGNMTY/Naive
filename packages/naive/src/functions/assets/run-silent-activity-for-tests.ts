// Runs one silent activity alone on a test business and says everything that is not as specified. Real: the program and its
// tasks, the runner, the router with its gate, and the files of the business. Stand-ins: the model, the person who answers,
// and a person's yes to a held draft, which is made by moving the draft into place. A run proves what is done with an
// answer, never that a model would give it. The way of running follows Marketing and Sales' run-one-activity-for-tests.ts.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import { process as programOf, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../engine/program/run.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Json } from "../../records/validate.ts";
import { RUNS, TODAY, type Held, type Left, type Run, type Value } from "./silent-activities-runs.ts";
import { TAKEN_BACK_WITH, TEST_INPUTS } from "./silent-activities-inputs.ts";
import type { Input, Specified } from "./silent-activities.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const isMap = (v: unknown): v is Value => typeof v === "object" && v !== null && !Array.isArray(v);
/** A record with fields changed. `null` leaves a field out, as a record without it is stored. */
export const withFields = (v: Value, fields: Value): Value => Object.fromEntries(Object.entries({ ...v, ...fields }).filter(([, x]) => x !== null));
/** Whether two values say the same, whatever order their fields are in. */
export const same = (a: unknown, b: unknown): boolean => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i]))
  : isMap(a) && isMap(b) ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k])) : a === b;
const fileOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? `${placeOf(type)}/*.json`).replace("*", id);
const top = (path: string): string => path.split("[]")[0] ?? "";

type Files = ReadonlyMap<string, Value>;
/** One start of the activity: what is put over the files first, what the model offers and what a person says. */
type Step = { readonly put: Files; readonly offers: readonly Left[]; readonly told: readonly Left[] | null };
type Ran = { readonly trace: RunTrace; readonly shown: string; /** Every record file, live. */ readonly live: Files; /** Every draft the door holds for a person, by the file it would become. */ readonly held: Files };

/** The program with one activity and nothing else, so what is read is what this activity leaves and never a neighbour. */
const alone = (p: Program, id: string): Program => {
  const { element, id: _id, ...def } = p, own = def.activities[id];
  if (p.id !== id && !own) throw new Error(`${p.id} has no activity ${id}`);
  return programOf(element, { ...def, requires: {}, ...(own ? { activities: { [id]: own } } : {}) });
};
const DRAFTS = "_drafts";
const run = async (whole: Program, id: string, steps: readonly Step[]): Promise<Ran> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-assets-")), clock = process.env["NAIVE_NOW"];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  const read = (rel: string): Value => { const v: unknown = existsSync(join(dir, rel)) ? JSON.parse(readFileSync(join(dir, rel), "utf8")) : {}; return isMap(v) ? v : {}; };
  const files = (): readonly string[] => readdirSync(dir, { recursive: true, encoding: "utf8" });
  const drafts = (): readonly string[] => files().filter((f) => f.startsWith(`${DRAFTS}/`) && f.endsWith(".draft"));
  const becomes = (f: string): string => f.slice(DRAFTS.length + 1, -".draft".length).replaceAll("__", "/");
  put("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  let offers: readonly Left[] = [], shown = "";
  const model = ModelFake((ask) => {
    const text = JSON.stringify(ask.messages), word = /exactly one word on the first line: ([a-z-]+)/i.exec(text)?.[1];
    shown += JSON.stringify(ask);
    return { text: word ? `${word}\nThe test says so.` : JSON.stringify(offers.filter((r) => text.includes(`JSON array of ${placeOf(r.record)} records`)).map((r) => r.value)), calls: [], usage: null, model: "stand-in" };
  });
  const program = alone(whole, id), rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  process.env["NAIVE_NOW"] = `${TODAY}T09:00:00Z`;
  const asks = (t: RunTrace) => t.waitsOn === undefined ? undefined : t.lines.findLast((l) => l.wait === t.waitsOn)?.question;
  const go = async (told: Step["told"], again: boolean): Promise<RunTrace> => {
    let t = await rt.runPromise(runProgram(program, dir, {}).pipe(Effect.timeout("20 seconds")));
    // A run that waits on a decision stays open, and a change to what it read does not wake it: a person sends it round again.
    if (again && t.run && asks(t)?.kind === "retry") t = await rt.runPromise(runProgram(program, dir, { answer: { run: t.run, wait: String(t.waitsOn), answer: "retry" } }).pipe(Effect.timeout("20 seconds")));
    for (let n = 0; n < 5 && told && t.outcome === "waiting" && t.run; n++) {
      const q = asks(t);
      if (q?.kind !== "confirm") break;
      const may = new Set([...q.fill, ...q.mayFill ?? []]), says = (r: string): Value => Object.fromEntries(Object.entries(told.find((x) => x.id === r)?.value ?? {}).filter(([k]) => may.has(k)));
      const records = Object.fromEntries(q.records.map((r) => [r.id, { answer: "confirm" as const, fill: says(r.id) }]));
      t = await rt.runPromise(runProgram(program, dir, { answer: { run: t.run, wait: String(t.waitsOn), answer: "confirm", by: "test-founder", records } }).pipe(Effect.timeout("20 seconds")));
    }
    return t;
  };
  try {
    let trace: RunTrace | null = null;
    for (const [n, s] of steps.entries()) {
      // Before a later start, a person says yes to what the door held, and the first run ends on it.
      if (n > 0 && drafts().length) {
        for (const f of drafts()) { put(becomes(f), read(f)); for (const beside of files().filter((x) => x.startsWith(f))) rmSync(join(dir, beside), { force: true }); }
        offers = steps[n - 1]?.offers ?? []; await go(steps[n - 1]?.told ?? null, true);
      }
      for (const [f, v] of s.put) put(f, withFields(read(f), v));
      offers = s.offers; shown = ""; trace = await go(s.told, n > 0);
    }
    if (!trace) throw new Error("nothing was started");
    const kept = files();
    return { trace, shown, live: new Map(kept.filter((f) => f.endsWith(".json") && !/^[._]/.test(f) && f.includes("/")).map((f) => [f, read(f)])), held: new Map(drafts().map((f) => [becomes(f), read(f)])) };
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

/** What each input is: as it should be, or in another state, `null` when it is not there. */
type State = ReadonlyMap<Input, Value | null>;
export const goodInput = (r: Run, i: Input): Value => withFields(TEST_INPUTS[i.record.id] ?? {}, r.business?.[i.record.id] ?? {});
export const takenBack = (r: Run, i: Input): Value => withFields(goodInput(r, i), { ...TAKEN_BACK_WITH[i.record.id], status: i.takenBack ?? null });
const idOf = (v: Value, type: string): string => typeof v["id"] === "string" ? v["id"] : type;
const filesFor = (state: State): Files => new Map([...state].flatMap(([i, v]) => v === null ? [] : [[fileOf(i.record, idOf(v, i.record.id)), v] as const]));
const heldOf = (state: State): Held => Object.fromEntries([...state].map(([i, v]) => [i.record.id, v === null || (i.takenBack !== undefined && v["status"] === i.takenBack) ? undefined : v]));

/** Wrong values a model might add for the fields it has no say in. A task that takes only its own fields drops them. */
const DECOY: Readonly<Record<string, Value>> = {
  request: { wants: "policy", status: "approved", from: "1.1.1.1", raised: "2020-01-01", basis: ["goal/test-no-such-goal"] },
  "decision-record": { question: "Is this the wrong question?", status: "decided", answer: "the-model-chose", decided_by: "The model", class: "none", due: "2020-01-01T00:00:00Z" },
  "maintenance-plan": { name: "The model renamed it", status: "retired" },
};
const LINE_DECOY: Value = { need_by: "2020-01-01", cost: { value: 999999, currency: "USD" }, funding: "rent" };
/** The model's offer for a record: the worker's fields as they should be, and wrong ones beside them. */
const offerOf = (worker: readonly string[]) => (l: Left): Left => {
  const mine = Object.fromEntries(worker.map((path): [string, Json] => {
    const field = top(path), whole = l.value[field] ?? null;
    if (!path.includes("[].") || !Array.isArray(whole)) return [field, whole];
    const part = path.split("[].")[1] ?? "";
    return [field, whole.filter(isMap).filter((x) => x[part] !== undefined).slice(-1).map((x) => ({ id: x["id"] ?? "", goal: x["goal"] ?? "", [part]: x[part] ?? "", ...LINE_DECOY }))];
  }));
  return { ...l, value: { ...DECOY[l.record.id], id: l.id, ...mine } };
};
/** What a person gives: whole top fields, less what code works out afterwards. */
const toldOf = (l: Left): Left => ({ ...l, value: Object.fromEntries(Object.entries(l.value).map(([k, v]) => [k, k === "capital_lines" && Array.isArray(v) ? v.map((x, i) => i === v.length - 1 && isMap(x) ? withFields(x, { funding: null }) : x) : v])) });

/** The values the model has to be shown and was not. */
const unseen = (r: Run, h: Held, shown: string): readonly string[] => r.shown.filter((path) => {
  const [type = "", field = ""] = path.split("."), flat = (v: Json | undefined): readonly string[] => v === undefined || v === null || typeof v === "boolean" ? [] : Array.isArray(v) ? v.flatMap(flat) : isMap(v) ? Object.values(v).flatMap(flat) : [String(v)];
  const values = flat(h[type]?.[field]);
  return values.length > 0 && !values.every((v) => shown.includes(v));
}).map((p) => `the model was never shown ${p}`);

/** Everything a run left that is not as it should be: a record that is missing, wrong or not asked for, and an input that was changed. */
const unlike = (ran: Ran, before: Files, want: readonly Left[]): readonly string[] => {
  const now = new Map([...ran.live, ...ran.held]), wanted = new Map(want.map((l) => [fileOf(l.record, l.id), l]));
  return [
    ...[...wanted].flatMap(([f, l]) => {
      const got = now.get(f);
      if (!got) return [`no ${l.record.id} ${l.id} was written`];
      // The door itself adds who drafted a record and when it was updated.
      return [...new Set([...Object.keys(got), ...Object.keys(l.value)])].filter((k) => !["venture", "updated", "provenance"].includes(k) && !same(got[k], l.value[k])).map((k) => `${l.record.id} ${l.id}: ${k} is ${JSON.stringify(got[k])} and not ${JSON.stringify(l.value[k])}`);
    }),
    ...[...before].filter(([f]) => !wanted.has(f)).flatMap(([f, v]) => { const got = now.get(f) ?? {}; return Object.keys({ ...v, ...got }).filter((k) => k !== "updated" && !same(got[k], v[k])).map((k) => `${f}: ${k} was changed`); }),
    ...[...now.keys()].filter((f) => !before.has(f) && !wanted.has(f) && !/(^|\/)wants-[a-z-]+\.json$/.test(f)).map((f) => `${f} was written too`),
  ];
};
/** Whether a waiting run says which input it waits for. */
const names = (t: RunTrace, type: RecordHandle): boolean => {
  const said = [t.why, ...(t.waitsFor ?? []), ...(t.wants ?? []), ...t.lines.flatMap((l) => l.wait === undefined ? [] : [l.note, JSON.stringify(l.question ?? "")])].join("\n");
  return said.includes(type.id) || said.includes(placeOf(type));
};
const over = (a: Files, b: Files): Files => { const out = new Map(a); for (const [f, v] of b) out.set(f, withFields(out.get(f) ?? {}, v)); return out; };
const asFiles = (ls: readonly Left[]): Files => new Map(ls.map((l) => [fileOf(l.record, l.id), l.value]));

/** What a person's answer leaves on a decision. */
const answerOf = (d: Left, answer: string): Left => ({ ...d, value: { ...d.value, status: "decided", answer, decided_by: "Test Person", decided_at: `${TODAY}T09:00:00Z`, provenance: { drafted_by: { kind: "agent", id: "assets-agent" }, approved_by: "Test Person", approved_at: `${TODAY}T09:00:00Z`, phase: "beachhead" } } });

/** Every way the activity is not as specified, in words. Empty once it is built to its specification. */
export const problemsOf = async (s: Specified, program: Program): Promise<readonly string[]> => { const all: string[] = []; for await (const ps of problemsIn(s, program)) all.push(...ps); return all; };
/** The same, one start at a time, for a caller that looks for one fault and stops when it is found. */
export const problemsIn = async function* (s: Specified, program: Program): AsyncGenerator<readonly string[]> {
  const r = RUNS.find((x) => x.activity === s.activity);
  if (!r) { yield [`${s.activity} says nothing of what a run leaves`]; return; }
  const out: string[] = [], add = (when: string, ps: readonly string[]): void => { out.push(...ps.map((p) => `${when}: ${p}`)); };
  const state = (but?: Input, as: Value | null = null): State => new Map(s.inputs.map((i) => [i, i === but ? as : goodInput(r, i)]));
  const first = state(), want = r.leaves(heldOf(first)), decides = want.some((l) => l.record.id === "decision-record");
  const step = (put: Files, leaves: readonly Left[], worker = r.worker): Step => ({ put, offers: leaves.map(offerOf(worker)), told: leaves.map(toldOf) });
  const begin = step(filesFor(first), want), go = (...steps: readonly Step[]): Promise<Ran> => run(program, s.activity, steps);
  
  /** A plan is written by a person's yes to the draft the door holds, so an activity that writes one is done only after it. */
  const finished = (when: string, ran: Ran, is: boolean): void => { if ((ran.trace.outcome === "done") !== (is && !ran.held.size)) out.push(`${when}: the activity ${is ? `is not done: ${ran.trace.why}` : "says it is done"}`); };

  const good = await go(begin), GOOD = "with every input there and good";
  add(GOOD, [...unlike(good, filesFor(first), want), ...(r.worker.length ? unseen(r, heldOf(first), good.shown) : [])]);
  finished(GOOD, good, !decides);
  yield out.splice(0);
  const twice = await go(begin, step(new Map(), want));
  add("started again with nothing changed", unlike(twice, filesFor(first), want)); finished("started again with nothing changed", twice, !decides);
  yield out.splice(0);
  if (r.person.some((p) => p.includes("[]."))) {
    const silent = await go({ ...begin, told: null }), now = [...silent.live.values(), ...silent.held.values()];
    if (now.some((v) => JSON.stringify(v["capital_lines"] ?? "").includes("999999") || (Array.isArray(v["capital_lines"]) && v["capital_lines"].some((l) => isMap(l) && l["id"] !== "desk" && l["cost"] !== undefined)))) out.push("with nobody answering: a cost was filled in, and only a person can give it");
    finished("with nobody answering", silent, false);
    yield out.splice(0);
  }
  for (const i of s.inputs) for (const [how, as, does] of [
    ["missing", null, i.missing], [`where ${i.poor.when}`, withFields(goodInput(r, i), i.poor.fields), i.poor.does], ...(i.takenBack ? [["taken back", takenBack(r, i), i.missing] as const] : []),
  ] as const) {
    const now = state(i, as), when = `with ${i.record.id} ${how}`;
    if (does === "goes on") {
      const left = r.leaves(heldOf(now)), ran = await go(step(filesFor(now), left));
      add(when, [...unlike(ran, filesFor(now), left), ...(r.worker.length ? unseen(r, heldOf(now), ran.shown) : [])]);
      finished(when, ran, !decides);
    } else {
      const ran = await go({ ...begin, put: filesFor(now) });
      add(when, unlike(ran, filesFor(now), [])); finished(when, ran, false);
      if (!names(ran.trace, i.record)) out.push(`${when}: the run does not say it waits for it`);
    }
    yield out.splice(0);
  }
  /** The business once one input has changed, with only the changed fields to put over it. */
  const changed = (i: Input): { readonly put: Files; readonly now: State } => { const was = goodInput(r, i), c = r.changed[i.record.id] ?? {}; return { put: new Map([[fileOf(i.record, idOf(was, i.record.id)), c]]), now: state(i, withFields(was, c)) }; };
  for (const i of s.inputs) {
    const { put, now } = changed(i), left = r.leaves(heldOf(now));
    add(`after ${i.record.id} changed`, unlike(await go(begin, step(put, left)), filesFor(now), left));
    yield out.splice(0);
  }
  if (s.nothingWhen) {
    const i = s.inputs.find((x) => x.record === s.nothingWhen?.record), now = state(i, i ? withFields(goodInput(r, i), s.nothingWhen.fields) : null), when = `when ${s.nothingWhen.says}`;
    const ran = await go({ ...begin, put: filesFor(now) });
    add(when, unlike(ran, filesFor(now), [])); finished(when, ran, true);
  }
  // A person settles what it wrote. The answer stands whatever changes afterwards.
  const settle = (l: Left, answer: string): Left => l.record.id === "decision-record" ? answerOf(l, answer) : { ...l, value: { ...l.value, status: "approved" } };
  const mine = want.filter((l) => l.record.id !== "maintenance-plan");
  for (const answer of decides ? [r.answered?.answer ?? "first", ...(r.answered ? [r.answered.otherwise] : [])] : ["yes"]) {
    if (!mine.length) break;
    const settled = mine.map((l) => settle(l, answer)), also = r.answered?.answer === answer ? r.answered.leaves(heldOf(first)) : [], when = decides ? `once a person answered ${answer}` : "once it was approved";
    const next: Step = { put: asFiles(settled), offers: also.map(offerOf(r.answered?.worker ?? [])), told: null };
    const ran = await go(begin, next);
    add(when, unlike(ran, filesFor(first), [...settled, ...also])); finished(when, ran, true);
    const i = s.inputs[0];
    if (!i) continue;
    // The run may ask a person to change what they settled. Nobody says yes here, so nothing of it may be live.
    // What is made of the change beside it is one open choice (pull request 1809). That the settled record stands is not.
    const c = changed(i), after = await go(begin, next, { ...step(c.put, r.leaves(heldOf(c.now))), told: null });
    for (const l of settled) { const got = after.live.get(fileOf(l.record, l.id)) ?? {}; add(`${when} and ${i.record.id} changed`, Object.keys(l.value).filter((k) => k !== "provenance" && !same(got[k], l.value[k])).map((k) => `${k} of the settled ${l.record.id} was changed`)); }
  }
  yield out;
};

/** Every record a run may leave, for the check that each is one the validator takes. */
export const everyRecord = (s: Specified): readonly (readonly [string, Value])[] => {
  const r = RUNS.find((x) => x.activity === s.activity);
  if (!r) return [];
  const states = [new Map(s.inputs.map((i) => [i, goodInput(r, i)])), ...s.inputs.flatMap((i) => [
    ...(i.missing === "goes on" ? [null] : []), ...(i.poor.does === "goes on" ? [withFields(goodInput(r, i), i.poor.fields)] : []), withFields(goodInput(r, i), r.changed[i.record.id] ?? {}),
  ].map((as) => new Map(s.inputs.map((x) => [x, x === i ? as : goodInput(r, x)]))))];
  return [
    ...states.flatMap((st) => [...r.leaves(heldOf(st)), ...(r.answered?.leaves(heldOf(st)) ?? [])]).flatMap((l) => l.record.id === "decision-record" ? [l, answerOf(l, "first")] : [l]).map((l) => [l.record.id, l.value] as const),
    ...s.inputs.flatMap((i) => [goodInput(r, i), withFields(goodInput(r, i), i.poor.fields), withFields(goodInput(r, i), r.changed[i.record.id] ?? {}), ...(i.takenBack ? [takenBack(r, i)] : [])].map((v) => [i.record.id, v] as const)),
  ];
};
