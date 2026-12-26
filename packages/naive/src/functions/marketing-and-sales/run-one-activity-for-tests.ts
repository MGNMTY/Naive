// Runs one activity of category 3.0 alone, on a test business, for the tests of what it writes. Real: the program and its
// tasks, the runner, the router with its gate and log, and the files of the business. Two stand-ins. The model answers with
// the words the example leaves to a worker and offers a made-up value for every field that is not a worker's to give, so a
// run proves what is done with an answer and never that a model would give it. A person's yes to a held draft is made by moving the draft into place, not through the command a person types.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import { process as programOf, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../engine/program/run.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { definesPath, type Row } from "../../checks/check-document-contents.ts";
import { validateValue } from "../../records/validate.ts";
import { readDataModel, readSchema } from "../../records/index.ts";
import type { Element } from "../metamodel/element.ts";
import { TEST_NOW, holds, type Answered, type Example, type InState, type Rec, type Specification } from "./what-an-activity-writes.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

/** The program with one activity and nothing else, so what is read is what this activity leaves and never a neighbour. */
const alone = (p: Program, activity: string): Program => {
  const { element, id: _id, ...def } = p, own = def.activities[activity];
  // A process that is one piece of work has no activities to pick from: the whole program is what runs.
  if (p.id === activity) return programOf(element, { ...def, requires: {} });
  if (!own) throw new Error(`${p.id} has no activity ${activity}`);
  return programOf(element, { ...def, requires: {}, activities: { [activity]: own } });
};
const isJson = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** A value as a record file holds it: a field set to undefined is not there. */
export const asKept = (v: unknown): Record<string, unknown> => { const kept: unknown = JSON.parse(JSON.stringify(v)); return isJson(kept) ? kept : {}; };

export const fileOf = (r: Pick<Rec, "record" | "id">): string => (filesOf(r.record)[0] ?? `${placeOf(r.record)}/*.json`).replace("*", r.id);

/** The business with one input put in a state: its records gone, or some of their fields replaced. */
export const inState = (business: readonly Rec[], s: Pick<InState, "input" | "set">): readonly Rec[] => business.flatMap((r) => r.record.id !== s.input.id ? [r] : s.set === null ? [] : [{ ...r, value: asKept({ ...r.value, ...s.set }) }]);

/** Every file of the business by its place, with all it holds. A held draft stands where it would go. */
type Business = ReadonlyMap<string, Readonly<Record<string, unknown>>>;
export type Ran = { readonly trace: RunTrace; readonly files: Business; /** All the model was shown in the last run. */ readonly shown: string; /** Whether the last run asked a person something. */ readonly asked: boolean; /** Whether its exit still failed after its last try, with no draft held that a person's yes would settle. */ readonly gaveUp: boolean };
/** What the runner and the router keep for themselves: the runs, and the log of who wrote what. Everything else is the business. */
const isBookkeeping = (file: string): boolean => file.startsWith(".naive/") || file === "provenance.jsonl";
/** The request the runner raises by itself for a record type nobody has made: `wants-<type>`, in its own fixed words (engine/program/import.ts). */
const raisedByTheRunner = (file: string, v: Readonly<Record<string, unknown>>): boolean => RAISED.get(file) !== undefined && v["wants"] === RAISED.get(file) && v["about"] === `${RAISED.get(file)} is missing`;
const RAISED: ReadonlyMap<string, string> = new Map(readDataModel().records.map((r) => [fileOf({ record: Request, id: `wants-${r.id}` }), r.id]));
const VENTURE = { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } };

/** One run: the business it finds, what the model answers with, what a person tells it, and the time it is. */
export type Run = { readonly business: readonly Rec[]; readonly offers: readonly Rec[]; readonly now: string; /** What a person gives when asked, by record: only fields the specification leaves to a person. Null when nobody answers. */ readonly told: readonly Rec[] | null };
/** The most questions one run may ask a person before the test gives up on it. */
const MOST_ASKED = 5;

/** Runs the activity once for each of `runs`, each on what the one before it left with the records given put in place. */
export const runActivity = async (p: Program, activity: string, runs: readonly Run[]): Promise<Ran> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-activity-")), clock = process.env["NAIVE_NOW"];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  const read = (rel: string): Record<string, unknown> | null => { const at = join(dir, rel); if (!existsSync(at)) return null; const v: unknown = JSON.parse(readFileSync(at, "utf8")); return isJson(v) ? v : null; };
  put("venture.json", VENTURE);
  let answers: readonly Rec[] = [], shown = "", asked = false;
  const model = ModelFake((ask) => {
    const text = JSON.stringify(ask.messages), wanted = answers.filter((r) => text.includes(`JSON array of ${placeOf(r.record)} records`));
    shown += JSON.stringify(ask);
    const word = /exactly one word on the first line: ([a-z-]+)/i.exec(text)?.[1];
    return { text: word ? `${word}\nThe test says so.` : JSON.stringify(wanted.map((r) => asKept(r.value))), calls: [], usage: null, model: "stand-in" };
  });
  const program = alone(p, activity), rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  /** What a person's yes does to each held draft: it is live, and the draft is gone. True when there was one. */
  const accept = (): boolean => {
    const held = existsSync(join(dir, "_drafts")) ? readdirSync(join(dir, "_drafts")).filter((f) => f.endsWith(".draft")) : [];
    for (const f of held) {
      put(f.slice(0, -6).replaceAll("__", "/"), read(`_drafts/${f}`));
      for (const beside of readdirSync(join(dir, "_drafts")).filter((x) => x.startsWith(f))) rmSync(join(dir, "_drafts", beside));
    }
    return held.length > 0;
  };
  try {
    let trace: RunTrace | null = null;
    const step = async (answer?: WaitAnswer): Promise<RunTrace> => rt.runPromise(runProgram(program, dir, answer ? { answer } : {}).pipe(Effect.timeout("20 seconds")));
    /** Runs until nothing is asked of a person any more, or the person has nothing to say. */
    const go = async (told: Run["told"]): Promise<RunTrace> => {
      let t = await step();
      for (let n = 0; n < MOST_ASKED && told && t.outcome === "waiting" && t.run; n++) {
        const q = asking(t);
        if (!q) break;
        asked = true;
        const may = new Set([...q.fill, ...q.mayFill ?? []]);
        const records = Object.fromEntries(q.records.map((r) => [r.id, { answer: "confirm" as const, fill: Object.fromEntries(Object.entries(asKept(told.find((x) => x.id === r.id && x.record.id === q.type)?.value ?? {})).filter(([k]) => may.has(k))) }]));
        t = await step({ run: t.run, wait: String(t.waitsOn), answer: "confirm", by: "test-founder", records });
      }
      return t;
    };
    for (const [n, run] of runs.entries()) {
      // Before a later run, a person accepts what the first one left waiting, and the first one ends.
      if (n > 0 && accept()) await go(runs[n - 1]?.told ?? null);
      process.env["NAIVE_NOW"] = run.now;
      for (const r of run.business) put(fileOf(r), asKept(r.value));
      answers = run.offers; shown = ""; asked = false;
      trace = await go(run.told);
    }
    if (!trace) throw new Error("no run was asked for");
    const files = new Map<string, Readonly<Record<string, unknown>>>(), all = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(dir.length + 1));
    const holds = (rel: string): Readonly<Record<string, unknown>> => /\.(json|draft)$/.test(rel) ? read(rel) ?? {} : { text: readFileSync(join(dir, rel), "utf8") };
    for (const f of all) if (!isBookkeeping(f) && !f.startsWith("_drafts/")) files.set(f, holds(f));
    for (const f of all) if (f.startsWith("_drafts/") && f.endsWith(".draft")) files.set(f.slice("_drafts/".length, -".draft".length).replaceAll("__", "/"), holds(f));
    for (const [f, v] of files) if (raisedByTheRunner(f, v)) files.delete(f);
    return { trace, shown, files, asked: asked || asking(trace) !== null, gaveUp: trace.waitsOn?.startsWith("end-or-retry/") === true && !all.some((f) => f.startsWith("_drafts/") && f.endsWith(".draft")) };
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

/** Whether two records say the same, whatever order their fields are in. */
const same = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isJson(a) && isJson(b)) return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return a === b;
};
/** The files these records make, the later layers over the earlier ones. */
const filed = (...layers: readonly (readonly Rec[])[]): Business => new Map([["venture.json", VENTURE], ...layers.flat().map((r) => [fileOf(r), asKept(r.value)] as const)]);
/** One difference between what should stand and what does: a whole file that is missing or too many, or one field. */
type Off = { readonly file: string; readonly field?: string; readonly want?: unknown; readonly got?: unknown };
/** Every way the business is not what it should be: every file, live or held, and every field of it. */
const unlike = (want: Business, got: Business): readonly Off[] => [...new Set([...want.keys(), ...got.keys()])].flatMap((file): readonly Off[] => {
  const a = want.get(file), b = got.get(file);
  if (!a || !b) return [{ file, want: a, got: b }];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !same(a[k], b[k])).map((field) => ({ file, field, want: a[field], got: b[field] }));
});
/** What a file is in words: the record in it, when the example knows it. */
const nameOf = (known: readonly Rec[], file: string): string => { const r = known.find((x) => fileOf(x) === file); return r ? `${r.record.id} ${r.id}` : file; };
const inWords = (known: readonly Rec[]) => (o: Off): string => {
  const what = nameOf(known, o.file);
  if (o.field !== undefined) return `${what}: ${o.field} is ${JSON.stringify(o.got)} and not ${JSON.stringify(o.want)}`;
  return o.got ? `${o.file} was written too` : `no ${what} was written`;
};
/** The same where nothing may be written. */
const asChange = (known: readonly Rec[]) => (o: Off): string => o.field !== undefined ? `${o.field} of ${nameOf(known, o.file)} was changed` : o.got ? `${o.file} was written` : `${nameOf(known, o.file)} was taken away`;

/** The records of one input's type as a change leaves them: what stands after the first run, with the fields replaced. */
const changedIn = (e: Example, c: Pick<InState, "input" | "set">): readonly Rec[] => {
  const stood = filed(e.business, e.leaves);
  return e.business.filter((r) => r.record.id === c.input.id).map((r) => ({ ...r, value: asKept({ ...stood.get(fileOf(r)), ...c.set }) }));
};
/** The records of the first run a person has answered since. */
const answeredIn = (e: Example, a: Answered): readonly Rec[] => e.leaves.filter((r) => r.record.id === a.record.id).map((r) => ({ ...r, value: asKept({ ...r.value, ...a.set }) }));

/** Whether a waiting run says which input it waits for: by its type, its place, or a question about it. */
const names = (t: RunTrace, type: RecordHandle): boolean => {
  const said = [...(t.waitsFor ?? []), ...(t.wants ?? []), ...t.lines.flatMap((l) => l.wait === undefined ? [] : [l.note, JSON.stringify(l.question ?? "")])].join("\n");
  return said.includes(type.id) || said.includes(placeOf(type)) || said.includes(type.id.replaceAll("-", " "));
};

/** The question of its own a run waits on a person with: a yes to a record, and not a list of what the run lacks. */
const asking = (t: RunTrace) => { const q = t.waitsOn === undefined ? undefined : t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "confirm" ? q : null; };
/** A record whose reasons say something else. */
const reworded = (v: Rec["value"]): Rec["value"] => ({ ...v, ...(Array.isArray(v["reasons"]) ? { reasons: v["reasons"].map((x: unknown) => isJson(x) ? { ...x, claim: "Other words the model had ready" } : x) } : {}) });
/** Every record the example says is left, in any state. */
const allOf = (e: Example): readonly Rec[] => [...e.leaves, ...[...e.missing, ...e.notGoodEnough, ...e.changed, ...e.takenBack, ...(e.answered ?? []).map((a) => a.then)].flatMap((c) => [...c.leaves ?? [], ...c.modelSays ?? []])];
const writeOf = (s: Specification, r: Pick<Rec, "record">) => s.writes.find((w) => w.act.record.id === r.record.id);
/** A record with only the fields a person may give. The id stays, because a record is known by it. */
const personsOwn = (s: Specification) => (r: Rec): Rec => ({ ...r, value: Object.fromEntries(Object.entries(r.value).filter(([k]) => k === "id" || writeOf(s, r)?.fields[k]?.by === "person")) });
/** What a model might say in a field that is not its to give. It has the field's own shape, so only who gave it is wrong. */
const madeUp = (v: unknown): unknown => {
  if (typeof v === "string") return /^\d{4}-\d\d/.test(v) ? v.replace(/^\d{4}/, "1999") : `${v}-made-up`;
  if (typeof v === "number") return v + 1;
  if (typeof v === "boolean") return !v;
  if (Array.isArray(v)) return v.map(madeUp);
  return isJson(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, madeUp(x)])) : v;
};
/** What the model offers for a record: a worker's words as they should be, and a made-up value for every other field, so a run that copies the answer whole is found. */
const offered = (s: Specification) => (r: Rec): Rec => {
  const w = writeOf(s, r), waits = w?.redraws && "field" in w.redraws.after ? w.redraws.after.field : null;
  return { ...r, value: Object.fromEntries(Object.entries(asKept(r.value)).map(([k, v]) => [k, k === "id" || k === waits || w?.fields[k]?.by === "worker" ? v : madeUp(v)])) };
};
/** Every single value at a path of a record, in words. */
const valuesAt = (v: unknown, path: readonly string[]): readonly string[] => {
  if (Array.isArray(v)) return v.flatMap((x) => valuesAt(x, path));
  const [head, ...rest] = path;
  if (head !== undefined) return isJson(v) ? valuesAt(v[head.replace(/\[\]$/, "")], rest) : [];
  return isJson(v) ? Object.values(v).flatMap((x) => valuesAt(x, [])) : v === undefined || v === null || typeof v === "boolean" ? [] : [String(v)];
};
/** Whether a value is there as itself: a number inside a longer one or inside a date is another value. */
const standsAlone = (text: string, v: string): boolean => /[^0-9.]/.test(v) ? text.includes(v) : new RegExp(`(?<![\\d.-])${v.replaceAll(".", "\\.")}(?![\\d-]|\\.\\d)`).test(text);
/** The input fields a worker's words are said to come from, and that the model was never shown a value of. A run that asked the model nothing has nothing to say about it, and one that goes on without an input need not show it. */
const neverShown = (s: Specification, business: readonly Rec[], shown: string, without: string | null, drawn: ReadonlySet<string>): readonly string[] => shown === "" ? [] : [...new Set(s.writes.filter((w) => drawn.has(w.act.record.id)).flatMap((w) => Object.values(w.fields).flatMap((f) => f.by === "worker" ? f.from : [])))].filter((from) => {
  const [type = "", ...path] = from.split(".");
  if (type === without) return false;
  const values = business.filter((r) => r.record.id === type).flatMap((r) => valuesAt(asKept(r.value), path));
  // What the model is shown is JSON inside JSON, so a quote in a value is escaped twice.
  return values.length > 0 && !values.some((v) => (/[^0-9.]/.test(v) && shown.includes(JSON.stringify(JSON.stringify(v).slice(1, -1)).slice(1, -1))) || standsAlone(shown, v));
}).map((from) => `the model was never shown ${from}, which its words come from`);

/**
 * Everything that is not as the specification says, in words. Empty once the activity is built to it. After every run the
 * whole business is compared, so a record nobody asked for is found as surely as one that is missing. The stand-in model
 * gives a worker's words and made-up values for the rest, and the stand-in person only a person's own, so code has to
 * supply its own: a task that asks the model names in `fills` the fields it takes from the answer.
 * One thing is not asked here: that a wait ends after its days, because the runner has no time limit on a wait yet.
 */
export const problemsOf = async (s: Specification, element: Element, program: Program): Promise<readonly string[]> => {
  const out: string[] = [], e = s.example, id = s.activity, first = e.now ?? TEST_NOW;
  const slot: unknown = element.outputs, value: unknown = Array.isArray(slot) ? slot : isJson(slot) ? slot["value"] : [];
  const named = new Set((Array.isArray(value) ? value : []).flatMap((o: unknown) => isJson(o) && isJson(o["record"]) && typeof o["record"]["schema"] === "string" ? [o["record"]["id"]] : []));
  for (const w of s.writes) if (!named.has(w.act.record.id)) out.push(`the element does not name ${w.act.record.id} among its outputs`);
  const run = (business: readonly Rec[], leaves: readonly Rec[], now: string | undefined, modelSays: readonly Rec[] = leaves): Run => ({ business, offers: modelSays.map(offered(s)), told: leaves.map(personsOwn(s)), now: now ?? first });
  const known = [...e.business, ...allOf(e)], said = inWords(known), changed = asChange(known), start = run(e.business, e.leaves, e.now);
  /** Runs, and compares the whole business with what should stand. `want` are the records the last run leaves, `there` what it found. */
  const leaves = async (when: string, runs: readonly Run[], want: readonly Rec[], there: readonly Rec[], without: string | null = null): Promise<Ran> => {
    const ran = await runActivity(program, id, runs), found = filed(there);
    // Only what this run drew up has words that come from anywhere: a record that stands as it was needs none.
    const drawn = new Set(want.filter((r) => !same(found.get(fileOf(r)), asKept(r.value))).map((r) => r.record.id));
    out.push(...[...unlike(filed(there, want), ran.files).map(said), ...neverShown(s, there, ran.shown, without, drawn)].map((p) => `${when}: ${p}`));
    if (ran.gaveUp) out.push(`${when}: the run tried again until it gave up, though all it needs is there`);
    return ran;
  };
  await leaves("with every input in order", [start], e.leaves, e.business);
  if (s.writes.some((w) => Object.values(w.fields).some((f) => f.by === "person"))) {
    const ran = await runActivity(program, id, [{ ...start, told: null }]), before = filed(e.business);
    const fields = (file: string) => { const r = e.leaves.find((x) => fileOf(x) === file); return r ? writeOf(s, r)?.fields : undefined; };
    // Until a person answers, a field the activity fills may stand anywhere on its way, such as a meeting that is still
    // planned. A person's own field stays as it was, and so does everything the activity does not fill.
    out.push(...unlike(before, ran.files).flatMap((o): readonly string[] => {
      const mine = fields(o.file), touched: readonly Off[] = o.field === undefined && o.got && mine ? Object.keys(o.got).map((field) => ({ file: o.file, field })) : [o];
      return touched.flatMap((t) => { const by = t.field === undefined ? undefined : mine?.[t.field]?.by; return by === "person" ? [`${t.field} of ${nameOf(known, t.file)} was filled in, and only a person can say it`] : by ? [] : [changed(t)]; });
    }).map((p) => `with nobody answering: ${p}`));
    if (!asking(ran.trace)) out.push("with nobody answering: the run does not ask a person");
  }
  for (const [state, says, cases] of [["missing", "missing", e.missing], ["not good enough", "notGoodEnough", e.notGoodEnough], ["taken back", "takenBack", e.takenBack]] as const) for (const c of cases) {
    const when = `with ${c.input.id} ${state}`, business = inState(e.business, c);
    if (c.leaves) { await leaves(when, [run(business, c.leaves, c.now, c.modelSays)], c.leaves, business, c.input.id); continue; }
    // The model is ready to answer as if all were well, so a run that goes on regardless is found.
    const ran = await runActivity(program, id, [run(business, e.leaves, c.now)]);
    out.push(...unlike(filed(business), ran.files).map((o) => `${when}: ${changed(o)}, and it must write nothing`));
    // One that stops puts no question of its own to a person. One that waits or asks has to say for what. The runner names
    // every input a closed activity lacks, whichever the answer is: it cannot yet tell a stop from a wait (EE-543).
    if (s.inputs.find((i) => i.record.id === c.input.id)?.[says].answer === "stop") { if (asking(ran.trace)) out.push(`${when}: the run asks a person, and it must stop`); }
    else if (!names(ran.trace, c.input)) out.push(`${when}: the run does not say it waits for ${c.input.id}`);
  }
  // Where the change is a person's answer to the question itself, the model offers other words, so a run that asks it for them is found.
  const tempted = (c: InState): readonly Rec[] => (c.leaves ?? []).map((r) => r.record.id === c.input.id && typeof c.set?.["answer"] === "string" && same(asKept(e.leaves.find((x) => fileOf(x) === fileOf(r))?.value ?? {})["reasons"], asKept(r.value)["reasons"]) ? { ...r, value: reworded(r.value) } : r);
  const stood = [...filed(e.business, e.leaves).keys()].flatMap((file) => [...e.leaves, ...e.business].find((r) => fileOf(r) === file) ?? []);
  const over = (there: readonly Rec[], more: readonly Rec[]): readonly Rec[] => [...there.filter((r) => !more.some((m) => fileOf(m) === fileOf(r))), ...more];
  for (const c of e.changed) {
    const now = changedIn(e, c), when = `after ${c.input.id} changed`, there = over(stood, now), ran = await leaves(when, [start, run(now, c.leaves ?? [], c.now, c.modelSays ?? tempted(c))], c.leaves ?? [], there);
    // Where all is left as it stood, a person has nothing new to say, so a run that asks them again is found.
    if (ran.asked && (c.leaves ?? []).every((r) => same(filed(there).get(fileOf(r)), asKept(r.value)))) out.push(`${when}: the run asks a person again, and nothing is left for them to say`);
  }
  for (const a of e.answered ?? []) {
    const answered = answeredIn(e, a), now = [...changedIn(e, a.then).filter((r) => !answered.some((x) => fileOf(x) === fileOf(r))), ...answered];
    // The model is ready to draw the answered record up again, as it would an open one, so a run that asks it to is found.
    const tempting = (e.changed.find((c) => c.input.id === a.then.input.id)?.leaves ?? []).filter((r) => !a.then.leaves.some((x) => fileOf(x) === fileOf(r)));
    const ran = await runActivity(program, id, [start, run(now, [...a.then.leaves, ...tempting], a.then.now, a.then.modelSays)]);
    out.push(...unlike(filed(e.business, e.leaves, now, a.then.leaves), ran.files).map((o) => `after a person answered the ${a.record.id} and ${a.then.input.id} changed: ${said(o)}`));
  }
  return out;
};

/**
 * The lowest element that holds every writer of a record type, as section 4 of the function's contract places it
 * (docs/master/C2-3-marketing-and-sales-apqc-3-0/contract.md). An activity under it may write the type, and one outside it
 * would move the type to another owner. The business itself owns the last three.
 */
const OWNER: Readonly<Record<string, string>> = {
  campaign: "3", interaction: "3", "marketing-message": "3", "market-anatomy": "3.1", "market-study": "3.1", segment: "3.1",
  channel: "3.2", "customer-journey": "3.2", "loyalty-program": "3.2", "marketing-brand": "3.2", "marketing-design-system": "3.2", "marketing-sitemap": "3.2", "publish-terms": "3.2",
  "marketing-content": "3.3", "marketing-plan": "3.3", "price-list": "3.3", "public-assets": "3.3", opportunity: "3.5", quote: "3.5", "sales-order": "3.5",
  "decision-record": "", request: "", meeting: "",
};
const under = (activity: string, owner: string): boolean => owner === "" || activity.startsWith(`${owner}.`);

/** What is wrong with a specification itself, whether or not anybody has built it. Empty when a person can read it and trust it. */
export const faultsOf = (s: Specification, row: Row | undefined): readonly string[] => {
  const out: string[] = [], e = s.example, id = s.activity;
  if (!row) return [`${id} has no row in the document register`];
  const written = s.writes.map((w) => w.act.record.id), read = s.inputs.map((i) => i.record.id);
  if (!written.length) out.push(`${id} writes nothing, so it belongs in the list of the ones left`);
  if (new Set(written).size < written.length) out.push(`${id} writes one record type twice`);
  for (const w of s.writes) {
    const type = w.act.record.id, owner = OWNER[type], fields = Object.keys(w.fields);
    if (owner === undefined) out.push(`${id} writes ${type}, which another function owns: it asks for one with a request`);
    else if (!under(id, owner)) out.push(`${id} writes ${type}, which only elements under ${owner} write`);
    if (w.act.record.data === "derived") out.push(`${id} writes ${type}, which is worked out and never written`);
    if (!fields.length) out.push(`${id} names no field of ${type}`);
    if (w.act.act === "modify" && [...w.act.owns].toSorted().join() !== fields.toSorted().join()) out.push(`${id} owns ${w.act.owns.join(", ")} of ${type} and fills ${fields.join(", ")}`);
    const must = (readSchema(w.act.record.schema) as { readonly required?: readonly string[] }).required ?? [];
    if (w.act.act === "create") for (const f of must) if (f !== "venture" && f !== "id" && !fields.includes(f)) out.push(`${id} makes a ${type} and never fills ${f}, which it cannot be without`);
    for (const [f, by] of Object.entries(w.fields)) for (const from of by.from) {
      const [t = "", ...path] = from.split("."), names = s.inputs.find((i) => i.record.id === t);
      if (!names) out.push(`${id} fills ${type}.${f} from ${from}, and ${t} is no input of it`);
      else if (!definesPath(t, path.join("."))) out.push(`${id} fills ${type}.${f} from ${from}, which the ${t} schema does not define`);
      else if (!names.reads.includes((path[0] ?? "").replace(/\[\]$/, ""))) out.push(`${id} fills ${type}.${f} from ${from}, and does not say it reads ${path[0]}`);
    }
  }
  // An example has to hold what is said about drawing a record up again, or the promise is only words.
  for (const w of s.writes) {
    const type = w.act.record.id, mine = e.answered?.filter((a) => a.record.id === type) ?? [];
    if (w.redraws) {
      if (w.act.act === "modify") out.push(`${id} modifies ${type}, whose fields it owns already, and names what it may draw up again`);
      for (const f of w.redraws.fields) if (!(f in w.fields)) out.push(`${id} draws up ${type}.${f} again and never fills it`);
      if (!mine.length) out.push(`${id} may draw up a ${type} again and never tries one a person has answered`);
    } else if (mine.length && w.act.act === "create") out.push(`${id} tries an answered ${type} and does not say it may draw one up again`);
    if (w.act.act === "create" && !("id" in w.fields)) out.push(`${id} makes a ${type} and never says who names it`);
    if (w.act.act === "create") for (const c of e.changed) for (const now of c.leaves ?? []) {
      const then = now.record.id === type ? e.leaves.find((r) => r.record.id === type && r.id === now.id) : undefined;
      if (then) for (const f of new Set([...Object.keys(then.value), ...Object.keys(now.value)])) if (!same(asKept(then.value)[f], asKept(now.value)[f]) && !w.redraws?.fields.includes(f)) out.push(`${id} changes ${f} of a ${type} it made once ${c.input.id} changes, and does not say it may`);
    }
  }
  if (new Set(read).size < read.length) out.push(`${id} names one input twice`);
  for (const i of s.inputs) for (const a of [i.missing, i.notGoodEnough, i.changed, i.takenBack]) if ("days" in a && a.days < 1) out.push(`${id} waits for ${i.record.id} with no time limit`);
  for (const item of s.closes) {
    const c = row.contents.find((x) => x.item === item);
    if (!c) out.push(`${id} closes "${item}", which is no content of its document`);
    else if (c.state === "held") out.push(`${id} closes "${item}", which is held already`);
    else if (c.fix === "drop") out.push(`${id} closes "${item}", which was dropped`);
  }
  const recs = [...e.business, ...allOf(e)];
  for (const r of recs) { const v = validateValue(r.record.schema, asKept(r.value)); if (v.status !== 0) out.push(`${id}: the test ${r.record.id} ${r.id} is not valid: ${(v.stdout || v.stderr).trim().split("\n")[0]}`); }
  // What a case leaves differs from what the run found only in fields the activity fills, or no build could ever pass it.
  const fits = (when: string, found: Business, leaves: readonly Rec[], alsoMay: (r: Rec) => readonly string[] = () => []): void => {
    for (const r of leaves) {
      const w = writeOf(s, r), was = found.get(fileOf(r)), is = asKept(r.value), waits = w?.redraws && "field" in w.redraws.after ? [w.redraws.after.field] : [];
      if (!was && w?.act.act !== "create") { out.push(`${id} ${when}: it leaves the ${r.record.id} ${r.id}, which nobody made`); continue; }
      const may = new Set([...Object.keys(w?.fields ?? {}), ...waits, ...alsoMay(r)]);
      for (const f of new Set([...Object.keys(is), ...Object.keys(was ?? {})])) if (!may.has(f) && !same(is[f], was?.[f])) out.push(`${id} ${when}: it does not fill ${f} of ${r.record.id} ${r.id}, which is ${JSON.stringify(was?.[f])} when it runs and ${JSON.stringify(is[f])} after`);
    }
  };
  fits("with every input in order", filed(e.business), e.leaves);
  for (const [state, cases] of [["missing", e.missing], ["not good enough", e.notGoodEnough], ["taken back", e.takenBack]] as const) for (const c of cases) fits(`with ${c.input.id} ${state}`, filed(inState(e.business, c)), c.leaves ?? []);
  for (const c of e.changed) fits(`after ${c.input.id} changed`, filed(e.business, e.leaves, changedIn(e, c)), c.leaves ?? []);
  for (const a of e.answered ?? []) {
    const when = `after a person answered the ${a.record.id} and ${a.then.input.id} changed`, twin = e.changed.find((c) => c.input.id === a.then.input.id && same(c.set, a.then.set));
    fits(when, filed(e.business, e.leaves, changedIn(e, a.then), answeredIn(e, a)), a.then.leaves);
    // The same change is tried with nothing answered. What it does to the records nobody has answered, it does here too.
    for (const r of twin?.leaves ?? []) if (r.record.id !== a.record.id && !same(asKept(r.value), filed(e.business, e.leaves, changedIn(e, a.then)).get(fileOf(r))) && !a.then.leaves.some((x) => fileOf(x) === fileOf(r))) out.push(`${id} ${when}: it does not say what becomes of the ${r.record.id} ${r.id}, which the same change brings up to date`);
  }
  // A request is named after the record it wants and what it is about, so whoever asks for the same thing finds the one that
  // is there. `wants-<type>` alone is the request the runner raises for a type that has no record.
  for (const r of recs) if (r.record.id === Request.id) { const start = `wants-${String(r.value["wants"])}-`; if (!r.id.startsWith(start) || r.id === start) out.push(`${id}: the test request ${r.id} is not named ${start}<what it is about>`); }
  for (const w of written) if (!e.leaves.some((r) => r.record.id === w)) out.push(`${id} writes ${w} and its example leaves none`);
  for (const i of s.inputs) if (!e.business.some((r) => r.record.id === i.record.id)) out.push(`${id} reads ${i.record.id} and its test business has none`);
  // Every answer is tried, for each input in each of the four states.
  for (const [says, cases] of [["missing", e.missing], ["notGoodEnough", e.notGoodEnough], ["changed", e.changed], ["takenBack", e.takenBack]] as const) {
    for (const i of s.inputs) if (!cases.some((c) => c.input.id === i.record.id)) out.push(`${id} never tries ${i.record.id} ${says}`);
    for (const c of cases) {
      const answer = s.inputs.find((i) => i.record.id === c.input.id)?.[says];
      if (!answer) out.push(`${id} tries ${c.input.id} ${says}, which is no input of it`);
      else if (says !== "changed" && holds(answer) !== (c.leaves === undefined)) out.push(`${id} tries ${c.input.id} ${says}: its answer is to ${answer.answer}, and the example says it ${c.leaves ? "goes on" : "holds"}`);
      if (says === "changed" && !c.leaves) out.push(`${id} tries ${c.input.id} changed and does not say what is left`);
      for (const f of Object.keys(c.set ?? {})) if (!s.inputs.find((i) => i.record.id === c.input.id)?.reads.includes(f)) out.push(`${id} tries ${c.input.id} ${says} by its ${f}, which it does not say it reads`);
      if (says === "missing" && c.set !== null) out.push(`${id} tries ${c.input.id} missing and leaves it there`);
    }
  }
  if (/[\u2014\u2013]/.test(JSON.stringify(s))) out.push(`${id} uses a long dash`);
  return out;
};
