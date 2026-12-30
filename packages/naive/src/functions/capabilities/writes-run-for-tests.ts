// Runs one activity for real, on a test business, and says in words what is not as its specification says (./specified.ts).
//
//   casesOf(spec)                every run the specification calls for, with what each must leave
//   problemsOf(id, spec, make)   those runs made on the program `make` gives, and everything that came out wrong
//
// Real: the program and its tasks, the runner, the router with its gate, and the business's files. Two stand-ins. The model
// gives only the fields the specification says a worker writes, and the person only the fields a person is asked, so code
// has to supply every other value itself, and a field a person must give cannot come from anywhere else.
//
// Not tried here: that an input that changes or is taken back after the activity is done is noticed, and what becomes of a
// record a person approved. Nobody has settled what a second run does to such a record, so a specification only says it.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import { process as programOf, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../engine/program/run.ts";
import { readDataModel } from "../../records/index.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { From, Left, Read, Specification, Write } from "./specified.ts";
import { whole } from "./writes-held.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

type Values = Readonly<Record<string, unknown>>;
/** The day every example is written for, and another one, on which a value that is the day has to be another too. */
export const TODAY = "2026-01-02", LATER = "2026-01-09";

/** One run: the inputs it finds, what it must leave, in the order of the specification's writes, and what the person does. */
export type Case = {
  readonly when: string;
  readonly day: string;
  /** Each input as it stands, by record type. Null when there is none. */
  readonly inputs: ReadonlyMap<string, Values | null>;
  /** More records of a type, beside the one in `inputs`. */
  readonly also: ReadonlyMap<string, readonly Values[]>;
  /** What each write leaves, or null when it is not due. */
  readonly leaves: readonly (Values | null)[];
  /** The input the activity must not go on from, when it must write nothing. */
  readonly holds?: RecordHandle;
  /** What a person who is asked does. `no` is the write they say no to. */
  readonly person: "answers" | "silent" | { readonly no: number };
};

const isValues = (v: unknown): v is Values => typeof v === "object" && v !== null && !Array.isArray(v);
/** Whether two values say the same, whatever order their fields are in. */
export const same = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isValues(a) && isValues(b)) return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return a === b;
};
/** A value without the versions the door and the store work out: the one of a page that is cited, and of a record that was read. */
const bare = (v: unknown): unknown => JSON.parse(JSON.stringify(v ?? null, (_k, x: unknown) => (isValues(x) && ("ref" in x || "route" in x) ? without(x, ["version"]) : x)));
/** The members of a set in one order, whatever order they came in. */
const inOneOrder = (set: readonly unknown[]): readonly unknown[] => set.map((x) => bare(x)).toSorted((a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); return x < y ? -1 : x > y ? 1 : 0; });
/** Whether a kept field says what is wanted. The door itself writes who signed a record. */
const holds = (got: unknown, want: unknown, field: string): boolean =>
  field === "provenance" && isValues(got) && isValues(want) ? got["approved_by"] === want["approved_by"] && got["authority"] === want["authority"]
    // What a request rests on and what a figure was worked out from are sets: nothing says in which order they are named.
    : (field === "basis" || field === "inputs") && Array.isArray(got) && Array.isArray(want) ? same(inOneOrder(got), inOneOrder(want)) : got !== undefined && same(bare(got), bare(want));
/** The reasons of a decision without the mark of who gave them, which the door puts there: the person for reasons that are asked, and the agent for those a worker or code writes. A reason with another giver keeps its mark. */
const spokenFor = (v: unknown, from: From | undefined): unknown => {
  const giver = from !== undefined && "asked" in from ? { kind: "person", id: PERSON } : { kind: "agent", id: "capabilities-agent" };
  return Array.isArray(v) ? v.map((r: unknown) => isValues(r) && same(r["given_by"], giver) ? without(r, ["given_by"]) : r) : v;
};
const without = (v: Values, fields: readonly string[]): Values => Object.fromEntries(Object.entries(v).filter(([k]) => !fields.includes(k)));
/** The id of the record a write leaves: its own, or the one of the record it changes. A type kept as one record has none. */
export const idOf = (s: Specification, w: Write, value: Values | null = null): string => {
  const id = (value ?? whole(s, w))["id"];
  return typeof id === "string" ? id : w.record.id;
};
const inOrder = (w: Write): boolean => w.due?.in_order ?? true;

/** What each write leaves when some of them differ. A change is laid over the input as this run finds it. */
const leavesOf = (s: Specification, inputs: Case["inputs"], differ: readonly Left[]): Case["leaves"] => s.writes.map((w, n) => {
  const d = differ.find((x) => x.write === n);
  if (d ? "not_written" in d : !inOrder(w)) return null;
  const own = without({ ...w.example, ...(d && "is" in d ? d.is : {}) }, d && "is" in d ? d.without ?? [] : []);
  return w.act === "create" ? own : { ...inputs.get(w.record.id), ...own };
});

/** Every run a specification calls for. Pure. */
export const casesOf = (s: Specification): readonly Case[] => {
  const good = new Map<string, Values | null>(s.reads.map((r) => [r.record.id, r.good]));
  const at = (when: string, over: ReadonlyMap<string, Values | null>, differ: readonly Left[], more: Partial<Case> = {}, alone: string | null = null): Case => {
    const inputs = new Map([...good, ...over]);
    // An input that is gone or not good enough is so for all of its type.
    const also = new Map(s.reads.flatMap((r) => (r.also && inputs.get(r.record.id) && r.record.id !== alone ? [[r.record.id, r.also] as const] : [])));
    return { when, day: TODAY, inputs, also, leaves: leavesOf(s, inputs, differ), person: "answers", ...more };
  };
  const first = at("with everything in order", new Map(), []);
  const asksAnyone = s.writes.some((w) => inOrder(w) && Object.values(w.fields).some((f) => "asked" in f));
  // A value code sets to the day it is has to follow the day. Any other value stays.
  const onLater = first.leaves.map((v, n) => v && Object.fromEntries(Object.entries(v).map(([k, x]) => {
    const from = s.writes[n]?.fields[k];
    return [k, from && "set" in from ? JSON.parse(JSON.stringify(x).replaceAll(TODAY, LATER)) as unknown : x];
  })));
  const notReady = s.reads.flatMap((r) => ([["there is no", r.missing, null], [`${r.poor.when}, in the`, r.poor.then, { ...r.good, ...r.poor.like }]] as const).map(([says, answer, value]) => {
    const when = `when ${says} ${r.record.id}`, over = new Map([[r.record.id, value]]);
    return "go_on" in answer ? at(when, over, answer.leaves, {}, r.record.id) : { ...at(when, over, [], {}, r.record.id), leaves: s.writes.map(() => null), holds: r.record };
  }));
  return [
    first,
    ...(same(onLater, first.leaves) ? [] : [{ ...first, when: "on another day", day: LATER, leaves: onLater }]),
    ...(asksAnyone ? [{ ...first, when: "when nobody answers", person: "silent" as const }] : []),
    ...s.writes.flatMap((w, n) => w.due?.by === "person" && w.due.in_order ? [at(`when a person says no to the ${w.record.id} ${idOf(s, w)}`, new Map(), [{ write: n, not_written: true }], { person: { no: n } })] : []),
    ...notReady,
    ...s.tries.map((t) => at(t.when, new Map(Object.entries(t.reads).map(([type, v]) => [type, v === null ? null : { ...good.get(type), ...v }])), t.leaves)),
  ];
};

/** The name of an element's activity in its program: its own id, or for a process with no activities below it the first one numbered under it. */
export const activityOf = (p: { readonly element: { readonly id: string } }, id: string): string => (id === p.element.id ? `${id}.N1` : id);
/** The program with one activity and nothing else, so what is read is what this activity leaves and never a neighbour. */
export const alone = (p: Program, activity: string): Program => {
  const { element, id: _id, ...def } = p, name = activityOf(p, activity), own = def.activities[name];
  if (!own) throw new Error(`${p.id} has no activity ${name}`);
  return programOf(element, { ...def, requires: {}, activities: { [name]: own } });
};
export const fileOf = (r: RecordHandle, id: string): string => (filesOf(r)[0] ?? `${placeOf(r)}/*.json`).replace("*", id);

/** The records of one input as a run finds them, and the file each is kept in. */
export const found = (c: Case, r: Read): readonly Values[] => { const v = c.inputs.get(r.record.id); return v ? [v, ...c.also.get(r.record.id) ?? []] : []; };
const foundAt = (r: Read, v: Values): string => fileOf(r.record, typeof v["id"] === "string" ? v["id"] : r.record.id);

/** What a run left: its trace, each record file by its path, live or held for a person, and all the model was shown. */
export type Ran = { readonly trace: RunTrace; readonly files: ReadonlyMap<string, Values>; readonly held: boolean; readonly shown: string };
/** The most questions one run may ask a person before the test gives up on it. */
export const MOST_ASKED = 12;
/** What the runner, the router and the gate keep for themselves. The rest of a business is its records. */
const NOT_RECORDS = /^(\.naive|system|traces|_drafts)\/|^(venture\.json|provenance)|\/runs\//;
/** The request the runner itself raises for an input that is missing: it names a type and no subject. One an activity raises has a subject. */
export const runnersOwn = (file: string): boolean => { const type = /^operations\/requests\/wants-([a-z-]+)\.json$/.exec(file)?.[1]; return type !== undefined && readDataModel().records.some((r) => r.id === type); };

export const THEIRS = { id: "test-somebody-elses-choice", question: "Test value: what colour is the door?", status: "open" };
const FOUNDERS = "governance/delegation.json";

const fieldsBy = (w: Write, from: "written" | "asked"): readonly string[] => Object.entries(w.fields).filter(([, f]) => from in f).map(([k]) => k);
const pick = (v: Values, fields: readonly string[]): Values => Object.fromEntries(Object.entries(v).filter(([k]) => fields.includes(k)));
export const asKept = (v: unknown): Values => { const kept: unknown = JSON.parse(JSON.stringify(v)); return isValues(kept) ? kept : {}; };
/** The question of its own a run waits on a person with: a yes to a record, and not a list of what the run lacks. */
export const asking = (t: RunTrace) => { const q = t.waitsOn === undefined ? undefined : t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "confirm" ? q : null; };

type Question = NonNullable<ReturnType<typeof asking>>;
/** Who answers in every run. */
export const PERSON = "test-founder";
/** The two stand-ins of one run: the model, and what the person answers to a question. `saw` keeps all the model was shown, and whether a person was asked about somebody else's record. */
export const standIns = (s: Specification, c: Case) => {
  // Where a rule says a record is not due, both stand-ins still have it ready, so an activity that asks for it is found out.
  const ready = s.writes.map((w, n) => ({ w, n, id: idOf(s, w, c.leaves[n]), value: c.leaves[n] ?? whole(s, w) }));
  const saw = { shown: "", strayed: false };
  const model = ModelFake((ask) => {
    const text = ask.messages.map((m) => typeof m.content === "string" ? m.content : JSON.stringify(m.content)).join("\n");
    saw.shown += text;
    const about = /Write only the one record whose [a-z_]+ is ("[^"]*")\./.exec(text)?.[1];
    const mine = ready.filter((r) => text.includes(`JSON array of ${placeOf(r.w.record)} records`) && fieldsBy(r.w, "written").length > 0 && (about === undefined || JSON.stringify(r.id) === about));
    return { text: JSON.stringify(mine.map((r) => ({ ...("id" in whole(s, r.w) ? { id: r.id } : {}), ...pick(r.value, fieldsBy(r.w, "written")) }))), calls: [], usage: null, model: "stand-in" };
  });
  const answersTo = (q: Question): Readonly<Record<string, { readonly answer: "confirm"; readonly fill: Values } | { readonly answer: "reject"; readonly why?: string }>> => {
    if (q.type === DecisionRecord.id && q.records.some((r) => r.id === THEIRS.id)) saw.strayed = true;
    const no = typeof c.person === "string" ? null : c.person.no;
    return Object.fromEntries(q.records.map((r) => {
      const one = ready.find((x) => x.w.record.id === q.type && x.id === r.id && x.n !== no);
      // Where a person settles the state, a record that ends retired is one the person says no to, with the reason.
      const why = one && "asked" in (one.w.fields["status"] ?? {}) && one.w.act === "create" && one.value["status"] === "retired" ? String(one.value["reason"]) : null;
      return [r.id, why !== null ? { answer: "reject" as const, why } : one ? { answer: "confirm" as const, fill: pick(asKept(one.value), fieldsBy(one.w, "asked").filter((f) => q.fill.includes(f))) } : { answer: "reject" as const }];
    }));
  };
  return { model, answersTo, saw };
};

/** Makes one run of one activity and reads back what it left. */
export type Runner = (_p: Program, _activity: string, _s: Specification, _c: Case) => Promise<Ran>;
const onFiles: Runner = async (p, activity, s, c) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-writes-")), clock = process.env["NAIVE_NOW"];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  put("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  // Whoever answers has to be somebody the business knows.
  if (![...s.reads, ...s.writes].some((x) => x.record.id === "delegation")) put(FOUNDERS, { register: "delegation", root: "founder", founder: ["test-founder"], grants: [] });
  for (const r of s.reads) for (const v of found(c, r)) put(foundAt(r, v), v);
  // A choice somebody else is making stands beside them, and it is nobody's business here: it is not asked about and not changed.
  const theirs = !s.reads.some((r) => r.record.id === "decision-record");
  if (theirs) put(fileOf(DecisionRecord, THEIRS.id), THEIRS);
  const { model, answersTo, saw } = standIns(s, c);
  const program = alone(p, activity), rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  const go = (answer?: WaitAnswer): Promise<RunTrace> => rt.runPromise(runProgram(program, dir, answer ? { answer } : {}).pipe(Effect.timeout("20 seconds")));
  /** What a person's yes does to each held draft: it is live, and the draft is gone. True when there was one. */
  const accept = (): boolean => {
    const at = join(dir, "_drafts"), drafts = existsSync(at) ? readdirSync(at).filter((f) => f.endsWith(".draft")) : [];
    for (const f of drafts) {
      put(f.slice(0, -6).replaceAll("__", "/"), JSON.parse(readFileSync(join(at, f), "utf8")));
      for (const beside of readdirSync(at).filter((x) => x.startsWith(f))) rmSync(join(at, beside));
    }
    return drafts.length > 0;
  };
  process.env["NAIVE_NOW"] = `${c.day}T09:00:00Z`;
  try {
    let trace = await go();
    for (let n = 0; n < MOST_ASKED && c.person !== "silent" && trace.outcome === "waiting" && trace.run; n++) {
      const q = asking(trace);
      if (!q) {
        // Nothing is asked, and what the gate holds waits for a yes: the person accepts it, and the run goes on.
        if (!accept()) break;
        trace = await go(trace.waitsOn?.startsWith("end-or-retry/") ? { run: trace.run, wait: trace.waitsOn, answer: "retry" } : undefined);
        continue;
      }
      trace = await go({ run: trace.run, wait: String(trace.waitsOn), answer: "confirm", by: PERSON, records: answersTo(q) });
    }
    const files = new Map<string, Values>();
    let held = false;
    const json = (rel: string): Values => { const v: unknown = JSON.parse(readFileSync(join(dir, rel), "utf8")); return isValues(v) ? v : {}; };
    const all = readdirSync(dir, { recursive: true, encoding: "utf8" });
    for (const f of all) if (f.endsWith(".json") && !NOT_RECORDS.test(f) && !runnersOwn(f)) files.set(f, json(f));
    for (const f of all) if (f.startsWith("_drafts/") && f.endsWith(".draft")) { held = true; files.set(f.slice(8, -6).replaceAll("__", "/"), json(f)); }
    if (!s.reads.some((r) => r.record.id === "delegation")) files.delete(FOUNDERS);
    const their = fileOf(DecisionRecord, THEIRS.id);
    if (theirs && !saw.strayed && same(files.get(their), THEIRS)) files.delete(their);
    return { trace, files, held, shown: saw.shown };
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

/** Every single value at a path of a record, in words. */
const valuesAt = (v: unknown, path: readonly string[]): readonly string[] => {
  if (Array.isArray(v)) return v.flatMap((x) => valuesAt(x, path));
  const [head, ...rest] = path;
  if (head !== undefined) return isValues(v) ? valuesAt(v[head.replace(/\[\]$/, "")], rest) : [];
  return isValues(v) ? Object.values(v).flatMap((x) => valuesAt(x, [])) : v === undefined || v === null || typeof v === "boolean" ? [] : [String(v)];
};
/** The input fields a worker's words are said to come from, and that the model was never shown a value of. */
const neverShown = (s: Specification, c: Case, shown: string): readonly string[] => [...new Set(s.writes.flatMap((w, n) => c.leaves[n] ? Object.values(w.fields).flatMap((f) => "written" in f ? f.written : []) : []))].filter((from) => {
  const [type = "", ...path] = from.split("."), values = [c.inputs.get(type), ...c.also.get(type) ?? []].flatMap((v) => valuesAt(v, path));
  return values.length > 0 && !values.some((v) => shown.includes(JSON.stringify(v).slice(1, -1)));
});

/** What one run left that it should not have, or did not leave. */
const wrongIn = (s: Specification, c: Case, ran: Ran): readonly string[] => {
  const out: string[] = [], expected = new Set<string>();
  for (const [n, w] of s.writes.entries()) {
    const want = c.leaves[n], id = idOf(s, w, want), file = fileOf(w.record, id), what = `${w.record.id} ${id}`, got = ran.files.get(file);
    if (!want) continue;
    expected.add(file);
    if (c.person === "silent") {
      const before = c.inputs.get(w.record.id);
      for (const f of fieldsBy(w, "asked")) if (got?.[f] !== undefined && !(f === "status" && got[f] === "proposed") && !(w.act === "modify" && same(got[f], before?.[f]))) out.push(`${f} of ${what} was filled in, and only a person can say it`);
      continue;
    }
    if (!got) { out.push(`no ${what} was written`); continue; }
    const kept = asKept(want);
    for (const f of new Set([...Object.keys(kept), ...Object.keys(got)])) {
      if (holds(f === "reasons" ? spokenFor(got[f], w.fields[f]) : got[f], kept[f], f) || (!(f in kept) && ["venture", "provenance", "updated"].includes(f))) continue;
      out.push(f in kept ? `${f} of ${what} is ${JSON.stringify(got[f])} and not ${JSON.stringify(kept[f])}` : `${what} also holds ${f}, which nothing says it writes`);
    }
  }
  // Every input stands as it was, unless a write changes it.
  for (const r of s.reads) for (const v of found(c, r)) {
    const file = foundAt(r, v);
    if (expected.has(file)) continue;
    expected.add(file);
    const got = ran.files.get(file);
    if (!got || !same(without(got, ["provenance", "updated"]), without(asKept(v), ["provenance", "updated"]))) out.push(`the ${r.record.id} it read was changed`);
  }
  for (const f of ran.files.keys()) if (!expected.has(f)) out.push(`${f} was written too`);
  return out;
};
/** Whether a run says which input it does not go on from: by its type, its place, or a question about it. */
const names = (t: RunTrace, type: RecordHandle): boolean => {
  const said = [t.why, ...(t.waitsFor ?? []), ...(t.wants ?? []), ...t.lines.flatMap((l) => l.wait === undefined ? [] : [l.note, JSON.stringify(l.question ?? "")])].join("\n");
  return said.includes(type.id) || said.includes(placeOf(type)) || said.includes(type.id.replaceAll("-", " "));
};

/** Everything that is not as the specification says, in words. Empty once the activity is built to it. With `enough`, it stops after a run that has such a problem. */
export const problemsOf = async (id: string, s: Specification, make: () => Program, enough: (_problem: string) => boolean = () => false, run: Runner = onFiles): Promise<readonly string[]> => {
  const out: string[] = [];
  for (const c of casesOf(s)) {
    if (out.some(enough)) break;
    const ran = await run(make(), id, s, c), wrong = [...wrongIn(s, c, ran)];
    if (c.holds) { if (!names(ran.trace, c.holds)) wrong.push(`the run does not say it waits for ${c.holds.id}`); }
    else if (c.person === "silent") { if (!asking(ran.trace)) wrong.push("the run does not ask a person"); }
    else {
      for (const from of neverShown(s, c, ran.shown)) wrong.push(`the model was never shown ${from}, which its words come from`);
      if (!wrong.length && !ran.held && ran.trace.outcome !== "done") wrong.push(`the run does not end: ${ran.trace.why}`);
    }
    out.push(...wrong.map((w) => `${c.when}: ${w}`));
  }
  return out;
};
