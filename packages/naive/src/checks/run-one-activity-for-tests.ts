// Runs one activity alone, on a test business, and says everything that is not as its specification has it
// (functions/finance/silent-activities/). Real: the program and its tasks, the runner, the router with its gate and log,
// and the files of the business. Two stand-ins. The model answers with the fields the specification leaves to a model and
// offers made up values for the others, so a run proves what is done with an answer and never that a model would give it.
// A person's yes to a held draft is made by moving the draft into place, not through the command a person types.
// Taken from Marketing and Sales' run-one-activity-for-tests.ts, which can use this one once both are on main.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../core/effect/model.ts";
import { filesOf, placeOf } from "../engine/program/acts.ts";
import { process as programOf, type Program } from "../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../engine/program/run.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { TEST_NOW, type Example, type Figures, type InState, type Rec, type Result } from "../functions/finance/silent-activities/example.ts";
import type { Answer, SilentActivity } from "../functions/finance/silent-activities/shape.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../", import.meta.url).pathname, "router/router.ts"));

/** The program with one activity and nothing else, so what is read is what this activity leaves and never a neighbour. */
const alone = (p: Program, activity: string): Program => {
  const { element, id: _id, ...def } = p, own = def.activities[activity];
  // A process that is one piece of work has no activities to pick from: the whole program is what runs.
  if (p.id === activity) return programOf(element, { ...def, requires: {} });
  if (!own) throw new Error(`${p.id} has no activity ${activity}`);
  return programOf(element, { ...def, requires: {}, activities: { [activity]: own } });
};
type Value = Readonly<Record<string, unknown>>;
const isJson = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** A value as a record file holds it: a field set to undefined is not there. */
export const asKept = (v: unknown): Record<string, unknown> => { const kept: unknown = JSON.parse(JSON.stringify(v)); return isJson(kept) ? kept : {}; };
export const fileOf = (r: Pick<Rec, "record" | "id">): string => (filesOf(r.record)[0] ?? `${placeOf(r.record)}/*.json`).replace("*", r.id);
/** The business with one input put in a state: its records gone, or some of their fields replaced. */
export const inState = (business: readonly Rec[], s: Pick<InState, "input" | "set">): readonly Rec[] =>
  business.flatMap((r) => r.record.id !== s.input.id ? [r] : s.set === null ? [] : [{ ...r, value: asKept({ ...r.value, ...s.set }) }]);

type Business = ReadonlyMap<string, Value>;
export type Ran = { readonly trace: RunTrace; /** Every record file after the run, a held draft standing where it would go. */ readonly files: Business; /** All the model was shown in the last run. */ readonly shown: string };
/** One run: the records put over the business before it, what the model answers with, what a person says when asked (null when nobody answers), and the time it is. */
type Run = { readonly business: readonly Rec[]; readonly offers: readonly Rec[]; readonly told: readonly Rec[] | null; readonly now: string };
/** The most questions one run may ask a person before the test gives up on it. */
const MOST_ASKED = 5;
/** What the runner and the router keep for themselves, and the request the runner raises by itself for a record type that has none. */
const notARecord = (file: string): boolean => /^(venture\.json$|\.naive\/)/.test(file);
/** Whether a record is the request the runner raises by itself for a record type nobody has made (../engine/program/import.ts). */
const raisedByTheRunner = (v: Value): boolean => typeof v["wants"] === "string" && v["id"] === `wants-${v["wants"]}` && v["about"] === `${v["wants"]} is missing`;
/** The question of its own a run waits on a person with: a yes to a record, and not a list of what the run lacks. */
const asking = (t: RunTrace) => { const q = t.waitsOn === undefined ? undefined : t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "confirm" ? q : null; };

/** Runs the activity once for each of `runs`, each on what the one before it left with the records given put over it. */
const runActivity = async (p: Program, activity: string, runs: readonly Run[]): Promise<Ran> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-activity-")), clock = process.env["NAIVE_NOW"];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  const read = (rel: string): Record<string, unknown> | null => { const at = join(dir, rel); if (!existsSync(at)) return null; const v: unknown = JSON.parse(readFileSync(at, "utf8")); return isJson(v) ? v : null; };
  put("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  let answers: readonly Rec[] = [], shown = "";
  const model = ModelFake((ask) => {
    const text = JSON.stringify(ask.messages), about = /Write only the one record whose [a-z_]+ is (?:\\+")([^"\\]+)/.exec(text)?.[1];
    const wanted = answers.filter((r) => text.includes(`JSON array of ${placeOf(r.record)} records`) && (about === undefined || Object.values(r.value).includes(about)));
    shown += JSON.stringify(ask);
    const word = /exactly one word on the first line: ([a-z-]+)/i.exec(text)?.[1];
    return { text: word ? `${word}\nThe test says so.` : JSON.stringify(wanted.map((r) => asKept(r.value))), calls: [], usage: null, model: "stand-in" };
  });
  const program = alone(p, activity), rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  const drafts = (): readonly string[] => existsSync(join(dir, "_drafts")) ? readdirSync(join(dir, "_drafts")) : [];
  const placeOfDraft = (f: string): string => f.slice(0, -".draft".length).replaceAll("__", "/");
  /** What a person's yes does to each held draft: it is live, and the draft is gone. True when there was one. */
  const accept = (): boolean => {
    const held = drafts().filter((f) => f.endsWith(".draft"));
    for (const f of held) {
      put(placeOfDraft(f), read(`_drafts/${f}`));
      for (const beside of drafts().filter((x) => x.startsWith(f))) rmSync(join(dir, "_drafts", beside));
    }
    return held.length > 0;
  };
  const step = async (answer?: WaitAnswer): Promise<RunTrace> => rt.runPromise(runProgram(program, dir, answer ? { answer } : {}).pipe(Effect.timeout("20 seconds")));
  /** Runs until nothing is asked of a person any more, or the person has nothing to say. */
  const go = async (told: Run["told"]): Promise<RunTrace> => {
    let t = await step();
    for (let n = 0; n < MOST_ASKED && told && t.outcome === "waiting" && t.run; n++) {
      const q = asking(t);
      if (!q) break;
      const may = new Set([...q.fill, ...q.mayFill ?? []]);
      const records = Object.fromEntries(q.records.map((r) => [r.id, { answer: "confirm" as const, fill: Object.fromEntries(Object.entries(asKept(told.find((x) => x.id === r.id && x.record.id === q.type)?.value ?? {})).filter(([k]) => may.has(k))) }]));
      t = await step({ run: t.run, wait: String(t.waitsOn), answer: "confirm", by: "test-founder", records });
    }
    return t;
  };
  try {
    let trace: RunTrace | null = null;
    for (const [n, run] of runs.entries()) {
      // Before a later run, a person accepts what the first one left waiting, and the first one ends.
      if (n > 0 && accept()) await go(runs[n - 1]?.told ?? null);
      process.env["NAIVE_NOW"] = run.now;
      for (const r of run.business) put(fileOf(r), asKept(r.value));
      answers = run.offers; shown = "";
      trace = await go(run.told);
    }
    if (!trace) throw new Error("no run was asked for");
    const files = new Map<string, Value>(), all = readdirSync(dir, { recursive: true, encoding: "utf8" });
    for (const f of all) if (f.endsWith(".json") && !f.startsWith("_drafts") && !notARecord(f)) files.set(f, read(f) ?? {});
    for (const f of drafts()) if (f.endsWith(".draft") && !notARecord(placeOfDraft(f))) files.set(placeOfDraft(f), read(`_drafts/${f}`) ?? {});
    for (const [f, v] of files) if (raisedByTheRunner(v)) files.delete(f);
    return { trace, shown, files };
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

/** Whether two values say the same, whatever order their fields are in. */
export const same = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isJson(a) && isJson(b)) return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return a === b;
};
/** Everything a run left that it should not have, or left out: every record of the business, whole. */
const unlike = (want: Business, got: Business): readonly string[] => [...new Set([...want.keys(), ...got.keys()])].flatMap((file) => {
  const a = want.get(file), b = got.get(file);
  if (!b) return [`${file} was not written`];
  if (!a) return [`${file} was written, and nothing asks for it`];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !same(a[k], b[k])).map((k) => `${file}: ${k} is ${JSON.stringify(b[k]) ?? "not there"} and not ${JSON.stringify(a[k]) ?? "left out"}`);
});
const filed = (...layers: readonly (readonly Rec[])[]): Business => new Map(layers.flat().map((r) => [fileOf(r), asKept(r.value)]));

/** The value a run said for a figure, or undefined when it said none. */
const saidIn = (t: RunTrace, what: string): unknown => {
  for (const line of t.lines.flatMap((l) => l.note.split("\n"))) {
    const at = line.indexOf(`${what}: `);
    if (at < 0) continue;
    try { return JSON.parse(line.slice(at + what.length + 2)); } catch { return line.slice(at + what.length + 2); }
  }
  return undefined;
};
const wrongFigures = (t: RunTrace, figures: Figures): readonly string[] => Object.entries(figures).flatMap(([what, want]) => {
  const got = saidIn(t, what);
  if (want === null) return got === undefined ? [] : [`it says "${what}" is ${JSON.stringify(got)}, and it cannot know`];
  return same(got, JSON.parse(JSON.stringify(want))) ? [] : [`"${what}" is ${got === undefined ? "not said" : JSON.stringify(got)} and not ${JSON.stringify(want)}`];
});
/** Whether a waiting run says which input it waits for: by its type, its place, or a question about it. */
const names = (t: RunTrace, type: RecordHandle): boolean => {
  const said = [...(t.waitsFor ?? []), ...(t.wants ?? []), ...t.lines.flatMap((l) => l.wait === undefined ? [] : [l.note, JSON.stringify(l.question ?? "")])].join("\n");
  return said.includes(type.id) || said.includes(placeOf(type)) || said.includes(type.id.replaceAll("-", " "));
};

/** Who gives each field of a record type, by its top field: a person where only one can know any part of it, a model where any part is its words, and code for the rest. */
export type Giver = "code" | "model" | "person";
export const topOf = (path: string): string => (path.split(".")[0] ?? "").replace(/\[\]$/, "");
export const giversOf = (a: SilentActivity): ReadonlyMap<string, ReadonlyMap<string, { readonly by: Giver; readonly from: readonly string[] }>> => {
  const out = new Map<string, Map<string, { by: Giver; from: readonly string[] }>>(), rank = { code: 0, model: 1, person: 2 } as const;
  for (const w of a.writes) for (const f of w.fields) {
    const by: Giver = f.by === "answered by a person" ? "person" : f.by === "answered by a model" ? "model" : "code";
    const fields = out.get(w.record.id) ?? new Map<string, { by: Giver; from: readonly string[] }>(), top = topOf(f.field), was = fields.get(top);
    // Only the words of a model have to come from what it was shown, so only their sources are kept.
    fields.set(top, { by: was && rank[was.by] > rank[by] ? was.by : by, from: [...was?.from ?? [], ...(by === "model" ? f.from : [])] });
    out.set(w.record.id, fields);
  }
  return out;
};
/** What a model might say in a field that is not its to give. It has the field's own shape, so only who gave it is wrong. */
const madeUp = (v: unknown): unknown => typeof v === "string" ? (/^\d{4}-\d\d-\d\d/.test(v) ? v.replace(/^\d{4}/, "1999") : `${v}-made-up`) : typeof v === "number" ? v + 1 : typeof v === "boolean" ? !v : Array.isArray(v) ? v.map(madeUp) : isJson(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, madeUp(x)])) : v;

const valuesAt = (v: unknown, path: readonly string[]): readonly string[] => {
  if (Array.isArray(v)) return v.flatMap((x) => valuesAt(x, path));
  const [head, ...rest] = path;
  if (head !== undefined) return isJson(v) ? valuesAt(v[head.replace(/\[\]$/, "")], rest) : [];
  return isJson(v) ? Object.values(v).flatMap((x) => valuesAt(x, [])) : v === undefined || v === null || typeof v === "boolean" ? [] : [String(v)];
};
/** Every single value the business holds at a path such as `invoice.lines[].total`, in words. */
export const valuesOf = (business: readonly Rec[], from: string): readonly string[] => { const [type = "", ...path] = from.split("."); return business.filter((r) => r.record.id === type).flatMap((r) => valuesAt(asKept(r.value), path)); };
/** Whether a value is there as itself: a number inside a longer one or inside a date is another value. */
const standsAlone = (text: string, v: string): boolean => /[^0-9.]/.test(v) ? text.includes(v) || text.includes(JSON.stringify(JSON.stringify(v).slice(1, -1)).slice(1, -1)) : new RegExp(`(?<![\\d.-])${v.replaceAll(".", "\\.")}(?![\\d-]|\\.\\d)`).test(text);

/** An answer that lets the activity write nothing until the input is right. */
export const holds = (a: Answer): boolean => a.do === "stop" || a.do === "wait" || a.do === "ask its maker";
/** The records an element says it stores, by type. */
const storedBy = (element: { readonly outputs: unknown }): ReadonlySet<string> => {
  const slot = element.outputs, value: unknown = Array.isArray(slot) ? slot : isJson(slot) ? slot["value"] : [];
  return new Set((Array.isArray(value) ? value : []).flatMap((o: unknown) => isJson(o) && isJson(o["record"]) && typeof o["record"]["schema"] === "string" ? [String(o["record"]["id"])] : []));
};

/**
 * Everything that is not as the specification says, in words. Empty once the activity is built to it. After every run
 * the whole business is compared, so a record nobody asked for is found as surely as one that is missing.
 * Two things cannot be asked yet, because the runner has neither: that a wait ends after its days, and which of the five
 * reasons an input is missing for. A missing input is tried as one nobody has made.
 */
export const problemsOf = async (a: SilentActivity, e: Example, element: { readonly outputs: unknown }, program: Program): Promise<readonly string[]> => {
  const out: string[] = [], givers = giversOf(a), id = String(a.activity), first = e.now ?? TEST_NOW, stored = storedBy(element);
  const giverOf = (r: Rec, k: string): Giver => givers.get(r.record.id)?.get(k)?.by ?? "code";
  for (const type of givers.keys()) if (!stored.has(type)) out.push(`the element does not name ${type} among its outputs`);
  /** The model's words, and made up values wherever code or a person settles the field. */
  const offered = (rs: readonly Rec[]): readonly Rec[] => rs.map((r) => ({ ...r, value: Object.fromEntries(Object.entries(asKept(r.value)).map(([k, v]) => [k, k === "id" || giverOf(r, k) === "model" ? v : madeUp(v)])) }));
  const told = (rs: readonly Rec[]): readonly Rec[] => rs.map((r) => ({ ...r, value: Object.fromEntries(Object.entries(r.value).filter(([k]) => giverOf(r, k) === "person")) }));
  const run = (business: readonly Rec[], leaves: readonly Rec[], now: string | undefined): Run => ({ business, offers: offered(leaves), told: told(leaves), now: now ?? first });
  /** The input fields a model's words are said to come from, that it was never shown a value of. */
  const neverShown = (business: readonly Rec[], ran: Ran, drawn: readonly Rec[], without: string | null): readonly string[] => ran.shown === "" ? [] :
    [...new Set(drawn.flatMap((r) => [...givers.get(r.record.id)?.entries() ?? []].flatMap(([k, g]) => k in r.value ? g.from : [])))]
      .filter((from) => !from.startsWith(`${without}.`)).filter((from) => { const vs = valuesOf(business, from); return vs.length > 0 && !vs.some((v) => standsAlone(ran.shown, v)); })
      .map((from) => `the model was never shown ${from}, which its words come from`);
  const check = async (when: string, runs: readonly Run[], want: Business, then: Result, business: readonly Rec[], without: string | null = null): Promise<void> => {
    const ran = await runActivity(program, id, runs);
    out.push(...[...unlike(want, ran.files), ...wrongFigures(ran.trace, then.says), ...neverShown(business, ran, then.leaves, without)].map((p) => `${when}: ${p}`));
  };
  const start = run(e.business, e.then.leaves, e.now);
  await check("with every input in order", [start], filed(e.business, e.then.leaves), e.then, e.business);

  const persons = e.then.leaves.flatMap((r) => Object.keys(r.value).filter((k) => giverOf(r, k) === "person").map((k) => ({ r, k })));
  if (persons.length) {
    const ran = await runActivity(program, id, [{ ...start, told: null }]), was = filed(e.business);
    for (const { r, k } of persons) { const now = ran.files.get(fileOf(r))?.[k]; if (now !== undefined && !same(now, was.get(fileOf(r))?.[k])) out.push(`with nobody answering: ${k} of ${fileOf(r)} was filled in, and only a person can say it`); }
    if (!asking(ran.trace)) out.push("with nobody answering: the run does not ask a person");
  }
  for (const [state, cases, answerOf] of [
    ["missing", e.missing, (i: number) => a.reads[i]?.missing.nobodyLooked], ["not good enough", e.notGoodEnough, (i: number) => a.reads[i]?.notGoodEnough], ["taken back", e.takenBack, (i: number) => a.reads[i]?.takenBack],
  ] as const) for (const c of cases) {
    const when = `with ${c.input.id} ${state}`, business = inState(e.business, c);
    if (c.then) { await check(when, [run(business, c.then.leaves, c.now)], filed(business, c.then.leaves), c.then, business, c.input.id); continue; }
    // The model is ready to answer as if all were well, so a run that goes on regardless is found.
    const ran = await runActivity(program, id, [run(business, e.then.leaves, c.now)]);
    out.push(...unlike(filed(business), ran.files).map((p) => `${when}: ${p}, and it must write nothing`));
    for (const what of Object.keys(e.then.says)) if (saidIn(ran.trace, what) !== undefined) out.push(`${when}: it says "${what}", and it must say nothing`);
    const answer = answerOf(a.reads.findIndex((r) => r.record.id === c.input.id));
    if (answer?.do === "stop") { if (asking(ran.trace)) out.push(`${when}: the run asks a person, and it must stop`); }
    else if (!names(ran.trace, c.input)) out.push(`${when}: the run does not say it waits for ${c.input.id}`);
  }
  const over = (c: Pick<InState, "input" | "set">): readonly Rec[] => inState(e.business, c).filter((r) => r.record.id === c.input.id);
  for (const c of e.changed) {
    // An input the first run changed itself keeps what that run wrote, with the change over it.
    const mine = e.then.leaves.filter((r) => r.record.id === c.input.id && e.business.some((b) => fileOf(b) === fileOf(r))).map((r) => ({ ...r, value: asKept({ ...r.value, ...c.set }) })), changed = [...over(c).filter((r) => !mine.some((m) => fileOf(m) === fileOf(r))), ...mine];
    await check(`after ${c.input.id} changed`, [start, run(changed, c.then.leaves, c.now)], filed(e.business, e.then.leaves, changed, c.then.leaves), c.then, inState(e.business, c));
  }
  for (const x of e.answered ?? []) {
    const answered = e.then.leaves.filter((r) => r.record.id === x.record.id).map((r) => ({ ...r, value: asKept({ ...r.value, ...x.set }) })), change = { input: x.input, set: x.change };
    // The model is ready to draw the answered record up again, as it would an open one, so a run that asks it to is found.
    const tempting = (e.changed.find((c) => c.input.id === x.input.id)?.then.leaves ?? []).filter((r) => !x.leaves.some((l) => fileOf(l) === fileOf(r)));
    const ran = await runActivity(program, id, [start, run([...answered, ...over(change)], [...x.leaves, ...tempting], x.now)]);
    out.push(...unlike(filed(e.business, e.then.leaves, over(change), answered, x.leaves), ran.files).map((p) => `after a person answered the ${x.record.id} and ${x.input.id} changed: ${p}`));
  }
  return out;
};
