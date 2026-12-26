// Runs one activity of category 3.0 alone, on a test business, for the tests of what it writes. Real: the program and its
// tasks, the runner, the router with its gate and log, and the files of the business. Two stand-ins. The model answers with
// the records the example says this run leaves, so a run proves what is done with an answer and never that a model would
// give it. A person's yes to a held draft is made by moving the draft into place, not through the command a person types.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import { process as programOf, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../engine/program/run.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { definesPath, type Row } from "../../checks/check-document-contents.ts";
import { validateValue } from "../../records/validate.ts";
import { readSchema } from "../../records/index.ts";
import type { Element } from "../metamodel/element.ts";
import { holds, type InState, type Rec, type Specification } from "./what-an-activity-writes.ts";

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

export type Ran = { readonly trace: RunTrace; /** What stands for one record now: live, or held as a draft for a person. */ readonly now: (_r: Pick<Rec, "record" | "id">) => Record<string, unknown> | null; /** Every file of a record type, live or held. */ readonly all: (_type: RecordHandle) => readonly string[] };

/** Runs the activity on a business, and once more on `then` when it is given. `leaves` is what the stand-in model answers with, run by run. */
export const runActivity = async (p: Program, activity: string, runs: readonly { readonly business: readonly Rec[]; readonly leaves: readonly Rec[] }[]): Promise<Ran> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-activity-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  const read = (rel: string): Record<string, unknown> | null => { const at = join(dir, rel); if (!existsSync(at)) return null; const v: unknown = JSON.parse(readFileSync(at, "utf8")); return isJson(v) ? v : null; };
  put("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  let answers: readonly Rec[] = [];
  const model = ModelFake((ask) => {
    const text = JSON.stringify(ask.messages), wanted = answers.filter((r) => text.includes(`JSON array of ${placeOf(r.record)} records`));
    const word = /exactly one word on the first line: ([a-z-]+)/i.exec(text)?.[1];
    return { text: word ? `${word}\nThe test says so.` : JSON.stringify(wanted.map((r) => asKept(r.value))), calls: [], usage: null, model: "stand-in" };
  });
  const program = alone(p, activity), rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  const draftOf = (rel: string): string => `_drafts/${rel.replaceAll("/", "__")}.draft`;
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
    const go = async (): Promise<RunTrace> => rt.runPromise(runProgram(program, dir).pipe(Effect.timeout("20 seconds")));
    for (const [n, run] of runs.entries()) {
      // Before a later run, a person accepts what the first one left waiting, and the first one ends.
      if (n > 0 && accept()) await go();
      // A later run finds what the first one left, with the changed input over it.
      for (const r of run.business) put(fileOf(r), n === 0 ? asKept(r.value) : { ...read(fileOf(r)), ...asKept(r.value) });
      answers = run.leaves;
      trace = await go();
    }
    const files = new Map<string, Record<string, unknown> | null>(), everyFile = (at: string): readonly string[] => existsSync(join(dir, at)) ? readdirSync(join(dir, at), { recursive: true, encoding: "utf8" }).map((f) => `${at}/${f}`) : [];
    const listed = readdirSync(dir).flatMap((top) => [top, ...(top.includes(".") ? [] : everyFile(top))]);
    for (const f of listed) if (/\.(json|draft)$/.test(f)) files.set(f, read(f));
    if (!trace) throw new Error("no run was asked for");
    return {
      trace,
      now: (r) => files.get(draftOf(fileOf(r))) ?? files.get(fileOf(r)) ?? null,
      all: (type) => { const [head = "", tail = ""] = fileOf({ record: type, id: "*" }).split("*"); return [...files.keys()].map((f) => f.startsWith("_drafts/") ? f.slice(8, -6).replaceAll("__", "/") : f).filter((f) => f.startsWith(head) && f.endsWith(tail)); },
    };
  } finally { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); }
};

/** Whether two records say the same, whatever order their fields are in. */
const same = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isJson(a) && isJson(b)) return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return a === b;
};
/** The fields of one record this activity answers for: the ones its specification fills. */
const wrongFields = (s: Specification, want: Rec, ran: Ran): readonly string[] => {
  const got = ran.now(want), w = s.writes.find((x) => x.act.record.id === want.record.id);
  if (!got) return [`no ${want.record.id} ${want.id} was written`];
  const expected = asKept(want.value);
  return Object.keys(w?.fields ?? {}).filter((f) => !same(got[f], expected[f])).map((f) => `${want.record.id} ${want.id}: ${f} is ${JSON.stringify(got[f])} and not ${JSON.stringify(expected[f])}`);
};
/** What of the activity's own fields a run changed, against the business it started from. */
const changedBy = (s: Specification, before: readonly Rec[], ran: Ran): readonly string[] => s.writes.flatMap((w) => {
  const were = before.filter((r) => r.record.id === w.act.record.id), more = ran.all(w.act.record).length > were.length ? [`a ${w.act.record.id} was written`] : [];
  return [...more, ...were.flatMap((r) => Object.keys(w.fields).filter((f) => !same(ran.now(r)?.[f], asKept(r.value)[f])).map((f) => `${f} of ${r.record.id} ${r.id} was changed`))];
});
/** Whether a waiting run says which input it waits for: by its type, its place, or a question about it. */
const names = (t: RunTrace, type: RecordHandle): boolean => {
  const said = [...(t.waitsFor ?? []), ...(t.wants ?? []), ...t.lines.flatMap((l) => l.wait === undefined ? [] : [l.note, JSON.stringify(l.question ?? "")])].join("\n");
  return said.includes(type.id) || said.includes(placeOf(type)) || said.includes(type.id.replaceAll("-", " "));
};

/** Everything that is not as the specification says, in words. Empty once the activity is built to it. */
export const problemsOf = async (s: Specification, element: Element, program: Program): Promise<readonly string[]> => {
  const out: string[] = [], e = s.example, id = s.activity;
  const slot: unknown = element.outputs, value: unknown = Array.isArray(slot) ? slot : isJson(slot) ? slot["value"] : [];
  const named = new Set((Array.isArray(value) ? value : []).flatMap((o: unknown) => isJson(o) && isJson(o["record"]) && typeof o["record"]["schema"] === "string" ? [o["record"]["id"]] : []));
  for (const w of s.writes) if (!named.has(w.act.record.id)) out.push(`the element does not name ${w.act.record.id} among its outputs`);
  const leaves = async (when: string, runs: Parameters<typeof runActivity>[2], want: readonly Rec[]): Promise<void> => {
    const ran = await runActivity(program, id, runs);
    out.push(...want.flatMap((r) => wrongFields(s, r, ran)).map((p) => `${when}: ${p}`));
  };
  await leaves("with every input in order", [{ business: e.business, leaves: e.leaves }], e.leaves);
  for (const [state, says, cases] of [["missing", "missing", e.missing], ["not good enough", "notGoodEnough", e.notGoodEnough], ["taken back", "takenBack", e.takenBack]] as const) for (const c of cases) {
    const when = `with ${c.input.id} ${state}`, business = inState(e.business, c);
    if (c.leaves) { await leaves(when, [{ business, leaves: c.leaves }], c.leaves); continue; }
    const ran = await runActivity(program, id, [{ business, leaves: e.leaves }]), wrote = changedBy(s, business, ran);
    out.push(...wrote.map((p) => `${when}: ${p}, and it must write nothing`));
    // One that stops has nothing to wait for. One that waits or asks has to say for what.
    if (s.inputs.find((i) => i.record.id === c.input.id)?.[says].answer !== "stop" && !names(ran.trace, c.input)) out.push(`${when}: the run does not say it waits for ${c.input.id}`);
  }
  for (const c of e.changed) await leaves(`after ${c.input.id} changed`, [{ business: e.business, leaves: e.leaves }, { business: inState(e.business, c).filter((r) => r.record.id === c.input.id), leaves: c.leaves ?? [] }], c.leaves ?? []);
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
  if (new Set(read).size < read.length) out.push(`${id} names one input twice`);
  for (const i of s.inputs) for (const a of [i.missing, i.notGoodEnough, i.changed, i.takenBack]) if ("days" in a && a.days < 1) out.push(`${id} waits for ${i.record.id} with no time limit`);
  for (const item of s.closes) {
    const c = row.contents.find((x) => x.item === item);
    if (!c) out.push(`${id} closes "${item}", which is no content of its document`);
    else if (c.state === "held") out.push(`${id} closes "${item}", which is held already`);
    else if (c.fix === "drop") out.push(`${id} closes "${item}", which was dropped`);
  }
  const recs = [...e.business, ...e.leaves, ...[...e.missing, ...e.notGoodEnough, ...e.changed, ...e.takenBack].flatMap((c) => c.leaves ?? [])];
  for (const r of recs) { const v = validateValue(r.record.schema, asKept(r.value)); if (v.status !== 0) out.push(`${id}: the test ${r.record.id} ${r.id} is not valid: ${(v.stdout || v.stderr).trim().split("\n")[0]}`); }
  for (const w of written) if (!e.leaves.some((r) => r.record.id === w)) out.push(`${id} writes ${w} and its example leaves none`);
  for (const i of s.inputs) if (!e.business.some((r) => r.record.id === i.record.id)) out.push(`${id} reads ${i.record.id} and its test business has none`);
  // Every state is tried: an input that goes missing for each input, and the other three at least once each.
  for (const i of s.inputs) if (!e.missing.some((c) => c.input.id === i.record.id)) out.push(`${id} never tries ${i.record.id} missing`);
  for (const [says, cases] of [["missing", e.missing], ["notGoodEnough", e.notGoodEnough], ["changed", e.changed], ["takenBack", e.takenBack]] as const) {
    if (!cases.length) out.push(`${id} tries no input ${says}`);
    for (const c of cases) {
      const answer = s.inputs.find((i) => i.record.id === c.input.id)?.[says];
      if (!answer) out.push(`${id} tries ${c.input.id} ${says}, which is no input of it`);
      else if (says !== "changed" && holds(answer) !== (c.leaves === undefined)) out.push(`${id} tries ${c.input.id} ${says}: its answer is to ${answer.answer}, and the example says it ${c.leaves ? "goes on" : "holds"}`);
      if (says === "changed" && !c.leaves) out.push(`${id} tries ${c.input.id} changed and does not say what is left`);
      if (says === "missing" && c.set !== null) out.push(`${id} tries ${c.input.id} missing and leaves it there`);
    }
  }
  if (/[\u2014\u2013]/.test(JSON.stringify(s))) out.push(`${id} uses a long dash`);
  return out;
};
