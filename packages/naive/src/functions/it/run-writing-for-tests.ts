// Runs one IT activity alone on a test business and says what it wrote that its specification (./writing.ts) does not
// allow. ./accept-writing.ts reads the activity's guard, check and declarations; this file runs its tasks and reads the
// files they left, so tasks that do nothing, or that keep whatever a model says, are found.
//
// Real: the program and its tasks, the runner, the router with its gate and log, and the business's files. Two stand-ins:
//   - the model answers every request for a type's records with one record. In the fields the specification leaves to a
//     person, to the clock or to a reference it puts a wrong value, as a model may. Told that its answer was refused, it
//     answers again without them. A run shows what is done with an answer, never that a model would give it.
//   - the person answers each question with the fields it asks for, in words of their own, or does not answer at all.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { valuesAt } from "../../core/field-path.ts";
import { placeOf } from "../../engine/program/acts.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { process as programOf, type Activity, type ProgramElement } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../engine/program/run.ts";
import { readDataModel } from "../../records/index.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Json } from "../../records/validate.ts";
import { Request } from "../../records/types/request.record.ts";
import { free, idOf, isJson, keptAt, leavesOf, moved, pointsAt, put, sampleOf, type Node, type Round, type Say, stepsIn, without, wrongWith } from "./samples.ts";
import { A_PERSON, THE_CLOCK, THE_RUN, type InputRule, type Write, type Writing } from "./writing.ts";

// The router and the agents' reach are found by path, as the engine's own tests find them, so this unit does not import a later one.
const SRC = new URL("../../", import.meta.url).pathname;
await import(join(SRC, "router/router.ts"));
const { functionWrites } = (await import(join(SRC, "engine/agents/reach.ts"))) as { readonly functionWrites: (_fn: string) => string[] };

/** The person who answers in every run. */
export const PERSON = "test-founder";
const BUSINESS = "test-business";
/** The business's time in the first round, and in a business a year on. */
const TODAY = "2026-03-02T09:00:00.000Z", A_YEAR_ON = "2027-04-05T09:00:00.000Z";

/** Who a value came from, as the test records say it. `nobody` is a value a model made up for a field that is not its own. */
type Giver = "input" | "model" | "person" | "nobody";
const WORDS_OF: Readonly<Record<Giver, string>> = { input: "the record", model: "the model", person: "the person", nobody: "nobody who may say it" };
const STEP: Readonly<Record<Giver, number>> = { input: 0, model: 2, person: 4, nobody: 6 };
/** States in which a record is settled, so that only somebody who may settle it puts it there. */
export const SETTLED: readonly unknown[] = ["decided", "approved", "judged", "registered"];
/** A state in which an input is there to be used, the likeliest first. An input whose specification calls for another one says so. */
const IN_FORCE: readonly string[] = ["active", "live", "approved", "connected", "in-use", "issued", "registered", "submitted", "reviewed", "open"];
const TYPES: ReadonlySet<string> = new Set(readDataModel().records.map((r) => r.id));
/** A state in which an input is taken back. */
const TAKEN_BACK: readonly string[] = ["retired", "withdrawn", "cancelled", "dropped", "superseded", "deleted", "revoked", "void", "disposed", "suspended", "not-applicable"];
const enumOf = (s: Node): readonly Json[] => Array.isArray(s["enum"]) ? (s["enum"] as Json[]).filter((x) => x !== null) : [];

/** One value at a place, in words that say who gave it and in which round. */
const said = (type: string, giver: Giver, round: Round): Say => (at, s) => {
  const to = pointsAt(type, at), list = enumOf(s);
  // The person who answers in a run has to be one of the business's people.
  if (type === "people" && at === "people[].id") return PERSON;
  if (at === "venture") return BUSINESS;
  if (to !== undefined) return giver === "nobody" ? "test-nowhere" : to === "people" ? PERSON : `test-${to}`;
  if (free(s)) return `${round === 1 ? "First" : "Second"} words of ${WORDS_OF[giver]} on ${type} ${at}`;
  if (list.length) return giver === "input" && at === "status" ? IN_FORCE.find((x) => list.includes(x)) ?? list[0]
    : (giver === "person" || giver === "nobody") && at === "status" ? (list.find((x) => SETTLED.includes(x)) ?? list.find((x) => x === "on-hold" || x === "dropped") ?? list[0])
      : giver === "nobody" ? list.at(-1) : giver === "model" && at !== "status" && round === 2 ? list[1] ?? list[0] : list[0];
  if (s["type"] === "boolean") return giver !== "person";
  return moved(s, STEP[giver] + round - 1);
};

/** Who settles a field, read from where its value comes from. A reference names an input by its id, and code can hold it to one that is there. */
export type Settles = "person" | "clock" | "reference" | "worker";
export const settles = (from: readonly string[]): Settles => from.includes(A_PERSON) ? "person" : from.includes(THE_RUN) ? "worker"
  : from.every((x) => x === THE_CLOCK) ? "clock" : from.every((x) => x.endsWith(".id")) ? "reference" : "worker";
/** The rule of a specification that a place of a record falls under: its own, or the one of the part it is in. */
export const ruleAt = (w: Write, at: string): readonly [string, readonly string[]] | null => {
  const path = Object.keys(w.fields).filter((f) => at === f || at.startsWith(`${f}.`) || at.startsWith(`${f}[]`)).toSorted((a, b) => b.length - a.length)[0];
  return path === undefined ? null : [path, w.fields[path]!.from];
};

export type Record$ = { readonly record: RecordHandle; readonly id: string; readonly value: Record<string, Json> };
/** An input as it stands in a round: everything the specification reads of it, filled, and saying what calls for the activity. */
export const inputIn = (s: Writing, i: InputRule, round: Round): Record$ => {
  const type = i.record.id;
  const read = s.writes.flatMap((w) => Object.values(w.fields).flatMap((f) => f.from)).filter((x) => x.startsWith(`${type}.`)).map((x) => x.slice(type.length + 1));
  const paths = [...new Set([...i.enough.fields, ...Object.keys({ ...i.calls, ...i.shows }), ...read])];
  const theirs = s.writes.find((w) => w.act === "modify" && w.record.id === type), given = said(type, "input", round);
  // A field a person is still to fill says something else than they will, or nobody could see that they were asked.
  const say: Say = (at, x) => { const called = ({ ...i.shows, ...i.calls })[at]; if (called !== undefined) return called; const rule = theirs && at !== "status" ? ruleAt(theirs, at) : null, list = enumOf(x); return rule && settles(rule[1]) === "person" && list.length > 1 ? list.at(list.length > 2 ? 1 : -1) : given(at, x); };
  const { value } = sampleOf(i.record, paths, say);
  return { record: i.record, id: idOf(i.record), value: "id" in value ? { ...value, id: idOf(i.record) } : value };
};
/** Whether a state says that a record was taken back. */
export const isBack = (status: unknown): boolean => TAKEN_BACK.some((x) => x === status);
/** An input that was taken back: in a state that says so, or gone where its type has none. */
const takenBack = (r: Record$): Record$ | null => {
  const to = TAKEN_BACK.find((x) => sampleOf(r.record, ["status"], (at, s) => at === "status" && enumOf(s).includes(x) ? x : undefined).value["status"] === x);
  return to === undefined ? null : { ...r, value: { ...r.value, status: to } };
};

/** An input that is not good enough: every field it has to have is left out, save one its type can't be kept without. */
const poorer = (i: InputRule, value: Record<string, Json>): Record<string, Json> => i.enough.fields.reduce((v, f) => { const next = without(v, stepsIn(f)) as Record<string, Json>; return wrongWith(i.record, next).length > wrongWith(i.record, v).length ? v : next; }, value);

/** The ids an input record gives a reference, from the business as it stands. */
const idsFrom = (from: readonly string[], business: readonly Record$[]): readonly Json[] => from.flatMap((x) => {
  const [type = "", ...path] = x.split(".");
  return business.filter((r) => r.record.id === type).flatMap((r) => path.join(".") === "id" ? [r.id] : valuesAt(r.value, path.join(".")) as Json[]);
});
/** Whether a place is declared to point at a record of a type the business has, so an id that is not there can be told. */
export const namesInput = (type: string, at: string, business: readonly Record$[]): boolean => { const to = pointsAt(type, at); return to !== undefined && business.some((r) => r.record.id === to); };
/** The day of the run, in the form a field takes it. */
const dayFor = (s: Node, today: string): Json | undefined => {
  if (s["type"] !== "string") return undefined;
  if (s["format"] === "date-time") return today;
  const pattern = typeof s["pattern"] === "string" ? new RegExp(s["pattern"], "u") : null;
  return [today.slice(0, 10), today.slice(0, 7), today.slice(0, 4), today].find((x) => !pattern || pattern.test(x));
};
/**
 * The record a write is to leave, as one of the two stand-ins would give it. `clean` is the model's second answer, once
 * the first was refused: the reference and the day are right, and what only a person can say is left out where the record can be kept without it.
 * Where the refusal lists the ids a reference may name (`may`), it takes one of those.
 */
const offered = (w: Write, giver: "model" | "clean" | "person", round: Round, business: readonly Record$[], today: string, may: readonly string[] = []): Record<string, Json> => {
  const type = w.record.id;
  const say = (round: Round): Say => (at, s) => {
    const rule = ruleAt(w, at);
    if (!rule) return at === "id" ? `test-new-${type}` : at === "venture" ? BUSINESS : undefined;
    const by = settles(rule[1]);
    // A model may name a record that is not there. Where the business has one of that type, code can tell.
    if (by === "worker" && giver === "model" && namesInput(type, at, business)) return "test-nowhere";
    // A record that is changed moves on to the state that ends its question. One that is new starts at its first.
    if (by === "worker" && at === "status" && w.act === "modify") return enumOf(s).find((x) => x === "judged" || x === "decided") ?? said(type, "model", round)(at, s);
    if (by === "worker") return said(type, "model", round)(at, s);
    if (by === "person") return said(type, giver === "person" ? "person" : "nobody", round)(at, s);
    if (giver === "model") return by === "reference" ? "test-nowhere" : said(type, "nobody", round)(at, s);
    const ids = by === "reference" ? idsFrom(rule[1], business) : [];
    return by === "reference" ? ids.find((x) => may.some((y) => y === x)) ?? ids[0] ?? (at.endsWith("citations[].ref") ? business[0]?.id : undefined) : dayFor(s, today);
  };
  const paths = Object.keys(w.fields), sample = sampleOf(w.record, paths, say(round));
  // Another word of a list may ask for fields the specification does not name, so there the first word stays.
  const { value } = sample.wrong.length || Object.keys(sample.value).some((k) => !(k in sampleOf(w.record, paths, say(1)).value)) ? sampleOf(w.record, paths, (at, s) => enumOf(s).length ? say(1)(at, s) : say(round)(at, s)) : sample;
  if (giver !== "clean") return value;
  return Object.entries(w.fields).filter(([, f]) => settles(f.from) === "person").reduce((v, [p]) => { const next = without(v, stepsIn(p)) as Record<string, Json>; return wrongWith(w.record, next).length > wrongWith(w.record, v).length ? v : next; }, value);
};

/** The request that asks another function for a record, as the model would write it: its words, and a wrong state, day, asker and basis beside them. */
export const requested = (w: Write, round: Round): Record<string, Json> => ({ id: `test-new-${w.record.id}`, wants: w.record.id, about: `${round === 1 ? "First" : "Second"} words of ${WORDS_OF.model} on the ${w.record.id} that is needed`, from: "8.1.1.1", basis: ["test-type/test-nowhere"], raised: "1999-01-01", status: "approved" });

/** What a person gives for one field of a record they are asked about: their own parts, over what stands there. */
const givenFor = (w: Write, field: string, now: Json | undefined, round: Round, business: readonly Record$[], today: string): Json | undefined => {
  const theirs = Object.entries(w.fields).filter(([p, f]) => stepsIn(p)[0] === field && settles(f.from) === "person");
  if (!theirs.length) return undefined;
  const whole = offered(w, "person", round, business, today)[field];
  if (now === undefined || now === null || (Array.isArray(now) && !now.length)) return whole;
  const mine = new Map(leavesOf(whole, field).filter(([at]) => { const r = ruleAt(w, at); return r !== null && settles(r[1]) === "person"; }));
  return [...mine].reduce<Json>((v, [at, to]) => put(v, at.slice(field.length), to), now);
};

/** One run: the business it finds, the round the stand-ins answer in, whether a person answers, and the time. */
type Run = { readonly business: readonly Record$[]; readonly gone?: readonly Record$[]; readonly round: Round; readonly answers: boolean; readonly now: string };
export type Ran = {
  readonly trace: RunTrace;
  /** Everything the model was shown, in each run. */
  readonly shown: readonly string[];
  /** Every record file, live or held as a draft for a person, by its place in the folder, after each run. */
  readonly after: readonly ReadonlyMap<string, Record<string, Json>>[];
  readonly held: ReadonlySet<string>;
  /** Whether a person was asked something of the activity's own in the last run. */
  readonly asked: boolean;
  /** The ids the model gave, by type. */
  readonly ids: ReadonlyMap<string, ReadonlySet<string>>;
};
/** The most questions one run may ask a person before the test gives up on it. */
const MOST_ASKED = 6;
/** Files a business keeps about itself, which no activity writes as a record. */
const OWN = /^(venture\.json|naive\.config\.json|_|\.|system\/|provenance|runs?\/|state\/|operations\/runs\/|governance\/(provenance|ledger))/;

/**
 * Lets IT's agent write the types an activity writes. A shipped program gives its function that reach by naming them
 * (programs-facts.json), and one that runs here alone is not shipped. Types only a person or another function writes stay shut.
 */
const reachFor = (s: Writing): void => {
  const reach = functionWrites("it");
  for (const w of s.writes) if (w.act !== "ask") for (const glob of [placeOf(w.record), `${placeOf(w.record)}/*`]) if (!reach.includes(glob)) reach.push(glob);
};

const ELEMENT: ProgramElement = { id: "8.1.1", level: 3 };
/** Runs the activity once for each of `runs`, each on what the one before it left. */
export const runAlone = async (s: Writing, a: Activity, runs: readonly [Run, ...Run[]]): Promise<Ran> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-it-writes-")), clock = process.env["NAIVE_NOW"];
  const putFile = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  const read = (rel: string): Record<string, Json> | null => { const at = join(dir, rel); if (!existsSync(at)) return null; const v: unknown = JSON.parse(readFileSync(at, "utf8")); return isJson(v) ? v : null; };
  putFile("venture.json", { id: BUSINESS, name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  reachFor(s);
  const own = s.writes.filter((w) => w.act !== "ask"), ids = new Map<string, Set<string>>();
  const shown: string[] = [];
  let now: Run = runs[0];
  const model = ModelFake((ask) => {
    const text = JSON.stringify(ask.messages), last = JSON.stringify(ask.messages.at(-1) ?? "");
    shown[shown.length - 1] += text;
    const word = /exactly one word on the first line: ([a-z-]+)/i.exec(text)?.[1];
    if (word) return { text: `${word}\nThe test says so.`, calls: [], usage: null, model: "stand-in" };
    const wanted = /Write only the one record whose id is \\+"(.*?)\\+"/.exec(last)?.[1], asks = s.writes.filter((w) => w.act === "ask");
    if (last.includes(`JSON array of ${placeOf(Request)} records`)) return { text: JSON.stringify(asks.filter((w) => wanted === undefined || asks.length === 1 || wanted.endsWith(w.record.id) || w === asks.filter((x) => wanted.startsWith(`wants-${x.record.id}-`)).toSorted((x, y) => y.record.id.length - x.record.id.length)[0]).slice(0, wanted === undefined ? asks.length : 1).map((w) => ({ ...requested(w, now.round), ...(wanted === undefined ? {} : { id: wanted }) }))), calls: [], usage: null, model: "stand-in" };
    const answers = own.filter((w) => last.includes(`JSON array of ${placeOf(w.record)} records`)).map((w) => {
      const v = offered(w, last.includes("Your last answer was refused:") ? "clean" : "model", now.round, now.business, now.now, /it may name only ([a-z0-9, -]+)/.exec(last)?.[1]?.split(", ") ?? []);
      const about = /Write only the one record whose (\w+) is \\+"(.*?)\\+"/.exec(last);
      const id = about?.[1] === "id" ? about[2]! : w.act === "modify" ? idOf(w.record) : `test-new-${w.record.id}`;
      const kept = { ...v, ...("id" in v || (about && onlyIdOf(placeOf(w.record)) === null) ? { id } : {}), ...(about && about[1] !== "id" ? { [about[1]!]: about[2]! } : {}) };
      ids.set(w.record.id, (ids.get(w.record.id) ?? new Set()).add(id));
      return kept;
    });
    return { text: JSON.stringify(answers), calls: [], usage: null, model: "stand-in" };
  });
  const program = programOf(ELEMENT, { title: "One activity alone", maxTries: 1, behind: true, activities: { [s.activity]: { ...a, entry: { ...a.entry, needs: [] } } } });
  const rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  const drafts = (): readonly string[] => existsSync(join(dir, "_drafts")) ? readdirSync(join(dir, "_drafts")).filter((f) => f.endsWith(".draft")) : [];
  const files = (): ReadonlyMap<string, Record<string, Json>> => {
    const listed = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".json") && !OWN.test(f));
    return new Map([...listed.map((f) => [f, read(f)] as const), ...drafts().map((f) => [f.slice(0, -6).replaceAll("__", "/"), read(`_drafts/${f}`)] as const)].flatMap(([f, v]) => v ? [[f, v] as const] : []));
  };
  try {
    const step = async (answer?: Parameters<typeof runProgram>[2]): Promise<RunTrace> => rt.runPromise(runProgram(program, dir, answer ?? {}).pipe(Effect.timeout("20 seconds")));
    const question = (t: RunTrace) => { const q = t.waitsOn === undefined ? undefined : t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return t.outcome === "waiting" && q?.kind === "confirm" ? q : null; };
    let asked = false;
    const go = async (): Promise<RunTrace> => {
      let t = await step();
      for (let n = 0; n < MOST_ASKED; n++) {
        const q = question(t);
        if (!q || !t.run) break;
        asked = true;
        if (!now.answers) break;
        const w = own.find((x) => x.record.id === q.type);
        const records = Object.fromEntries(q.records.map((r) => [r.id, { answer: "confirm" as const, fill: Object.fromEntries((w ? [...q.fill, ...q.mayFill ?? []] : []).flatMap((k) => { const v = givenFor(w!, k, r.value[k] as Json | undefined, now.round, now.business, now.now); return v === undefined ? [] : [[k, v]]; })) }]));
        t = await step({ answer: { run: t.run, wait: String(t.waitsOn), answer: "confirm", by: PERSON, records } });
      }
      return t;
    };
    const after: ReadonlyMap<string, Record<string, Json>>[] = [];
    let trace: RunTrace | null = null;
    for (const [n, run] of runs.entries()) {
      // Before a later run a person accepts what the first one left waiting at the door, and the first one ends.
      if (n > 0 && drafts().length) {
        for (const f of drafts()) { putFile(f.slice(0, -6).replaceAll("__", "/"), read(`_drafts/${f}`)); for (const beside of readdirSync(join(dir, "_drafts")).filter((x) => x.startsWith(f))) rmSync(join(dir, "_drafts", beside)); }
        await go();
        after[n - 1] = files();
      }
      now = run; shown.push(""); asked = false;
      process.env["NAIVE_NOW"] = run.now;
      for (const r of run.gone ?? []) rmSync(join(dir, keptAt(r.record, r.id)), { force: true });
      for (const r of run.business) {
        const file = keptAt(r.record, r.id), was = runs[n - 1]?.business.find((x) => x.record.id === r.record.id)?.value, stands = n ? read(file) : null;
        // A later run finds only what changed since, over what the first one left: what the activity wrote itself stays.
        const mine = own.find((w) => w.act === "modify" && w.record.id === r.record.id), all = leavesOf(r.value);
        const over = !was || !stands ? null : all.filter(([at], k) => all.findIndex(([x]) => x === at) === k && !same(at$(was, at), at$(r.value, at)) && !(mine && ruleAt(mine, at)));
        putFile(file, over && stands ? over.reduce<Json>((v, [at, to]) => put(v, at, to), stands) : r.value);
      }
      trace = await go();
      after.push(files());
    }
    return { trace: trace!, shown, after, held: new Set(drafts().map((f) => f.slice(0, -6).replaceAll("__", "/"))), asked, ids };
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

const same = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isJson(a) && isJson(b)) return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return a === b;
};
/** The places a write names, each with its values in a record. */
const partsOf = (w: Write, value: Readonly<Record<string, Json>>): readonly { readonly path: string; readonly by: Settles; readonly from: readonly string[]; readonly at: string; readonly value: Json }[] =>
  leavesOf(value).flatMap(([at, v]) => { const rule = ruleAt(w, at); return rule ? [{ path: rule[0], by: settles(rule[1]), from: rule[1], at, value: v }] : []; });
const at$ = (value: Readonly<Record<string, Json>>, at: string): readonly Json[] => leavesOf(value).filter(([x]) => x === at).map(([, v]) => v);
/** The input types a field rests on. */
export const restsOn = (from: readonly string[]): readonly string[] => from.filter((x) => ![A_PERSON, THE_CLOCK, THE_RUN].includes(x)).map((x) => x.split(".")[0]!);
const folderOf = (r: RecordHandle): readonly [string, string] => { const [head = "", tail = ""] = keptAt(r, "*").split("*"); return [head, tail]; };
const isOf = (r: RecordHandle, file: string): boolean => { const [head, tail] = folderOf(r); return keptAt(r, "*").includes("*") ? file.startsWith(head) && file.endsWith(tail) && !file.slice(head.length, file.length - tail.length).includes("/") : file === keptAt(r, ""); };
type Files = ReadonlyMap<string, Record<string, Json>>;
/** The request the runner raises by itself for a type that has no record (`requestIdFor`). An activity's own request says what it is about as well: `wants-<type>-<subject>`. */
const raisedByRunner = (file: string): boolean => { const type = /(^|\/)wants-([a-z0-9-]+)\.json$/.exec(file)?.[2]; return type !== undefined && TYPES.has(type); };
const names = (t: RunTrace, r: RecordHandle): boolean => {
  const words = [...(t.waitsFor ?? []), ...(t.wants ?? []), t.why, ...t.lines.map((l) => `${l.note}${JSON.stringify(l.question ?? "")}`)].join("\n");
  return [r.id, placeOf(r), r.id.replaceAll("-", " ")].some((x) => words.includes(x));
};

/** What one write left: the records of its type that were not there before, or the one it changed. */
const leftBy = (s: Writing, w: Write, before: Files, after: Files): readonly (readonly [string, Record<string, Json>])[] => {
  if (w.act === "ask") return [...after].filter(([f, v]) => isOf(Request, f) && !before.has(f) && !raisedByRunner(f) && v["wants"] === w.record.id && v["from"] === s.activity);
  if (w.act === "create") return [...after].filter(([f]) => isOf(w.record, f) && !before.has(f));
  const f = keptAt(w.record, idOf(w.record)), v = after.get(f), was = before.get(f);
  // One it could go on without is made where there was none.
  return v && (!was || partsOf(w, v).some((p) => !same(at$(was, p.at), at$(v, p.at)))) ? [[f, v]] : [];
};

/** The input fields some words come from that the model was not shown a value of. A run that never asked it has nothing to say about it. */
const neverShown = (from: readonly string[], run: Run, shown: string, lacking: ReadonlySet<string>): readonly string[] => shown === "" ? [] : [...new Set(from)].filter((x) => {
  const [t = "", ...path] = x.split("."), known = run.business.filter((r) => r.record.id === t).flatMap((r) => valuesAt(r.value, path.join("."))).flatMap((y) => leavesOf(y).map(([, z]) => z)).filter((y) => typeof y === "string" && y.includes(" words of "));
  return known.length > 0 && !lacking.has(t) && !known.some((y) => shown.includes(String(y)));
});

/** What is wrong with the records of one finished run, with `lacking` the inputs that were not there or not good enough. */
const wrongIn = (s: Writing, ran: Ran, run: Run, n: number, lacking: ReadonlySet<string>): readonly string[] => {
  const out: string[] = [], after = ran.after[n]!, before: Files = n > 0 ? ran.after[n - 1]! : new Map(run.business.map((r) => [keptAt(r.record, r.id), r.value]));
  for (const w of s.writes) {
    const got = leftBy(s, w, before, after), type = w.record.id;
    if (!got.length) { if (w.onlyIf === undefined) out.push(w.act === "ask" ? `no request for a ${type} was raised` : w.act === "modify" ? `the ${type} stands as it was found` : `no ${type} was written`); continue; }
    if (w.act === "ask") {
      for (const [f, v] of got) {
        if (v["status"] !== "requested") out.push(`${f} begins as ${JSON.stringify(v["status"])}, and only a person moves a request on`);
        if (v["raised"] !== run.now.slice(0, 10)) out.push(`${f} says it was raised on ${JSON.stringify(v["raised"] ?? null)} and not on the day of the run`);
        const basis = (Array.isArray(v["basis"]) ? v["basis"] : []) as readonly Json[], there = new Set(run.business.map((r) => `${r.record.id}/${r.id}`));
        const rests = Object.values(w.fields).flatMap((x) => x.from).filter((x) => restsOn([x]).length), by = v["about"] === requested(w, run.round)["about"];
        if (by && ran.shown[n] !== "") out.push(...neverShown(rests, run, ran.shown[n]!, lacking).map((from) => `${f} asks for what rests on ${from}, which the model was never shown`));
        if (!basis.length) out.push(`${f} names no record it was raised from`);
        for (const b of basis) if (!there.has(String(b))) out.push(`${f} says it was raised from ${JSON.stringify(b)}, which is no input of it`);
      }
      continue;
    }
    // One record for each the model was asked for, or one that code made by itself.
    const given = ran.ids.get(type) ?? new Set(), more = got.filter(([, v]) => !given.has(String(v["id"])));
    if (w.act === "create" && got.length > Math.max(1, given.size) + (w.besides ?? 0)) out.push(`${more[0]?.[0] ?? got[1]![0]} was written too, and nothing calls for it`);
    for (const [f, v] of got) {
      const model = offered(w, "model", run.round, run.business, run.now), person = offered(w, "person", run.round, run.business, run.now), parts = partsOf(w, v);
      for (const p of Object.keys(w.fields)) {
        const rests = restsOn(w.fields[p]!.from);
        if (!(rests.length && rests.every((x) => lacking.has(x)) && !w.fields[p]!.from.includes(A_PERSON)) && !valuesAt(v, p).some((x) => x !== null && x !== "" && !(Array.isArray(x) && !x.length))) out.push(`${type}.${p} is empty`);
      }
      const stood = before.get(f) ?? {};
      // Each field it changes says something new, unless what it is to say stands there already.
      for (const p of Object.keys(w.fields)) {
        const under = ([at]: readonly [string, Json]): boolean => ruleAt(w, at)?.[0] === p, had = ([at, x]: readonly [string, Json]): boolean => at$(stood, at).some((y) => same(x, y));
        const wants = leavesOf(settles(w.fields[p]!.from) === "person" ? person : model).filter(under), rests = restsOn(w.fields[p]!.from);
        if (before.has(f) && p !== "status" && !wants.every(had) && leavesOf(v).filter(under).every(had) && !(rests.length && rests.every((x) => lacking.has(x)))) out.push(`${type}.${p} stands as it was found`);
      }
      for (const p of parts) {
        if (p.at !== "status" && at$(stood, p.at).some((x) => same(x, p.value))) continue;
        const words = `${type}.${p.at} is ${JSON.stringify(p.value)}`;
        if (p.by === "person" && !(p.at === "status" ? !same(p.value, before.get(f)?.["status"]) : [...at$(person, p.at), PERSON, run.now, run.now.slice(0, 10)].some((x) => same(x, p.value)))) out.push(`${words}, and the person did not say so`);
        if (p.by === "clock" && at$(model, p.at).some((x) => same(x, p.value))) out.push(`${words}, which the model made up`);
        // With nothing to cite there, a reason still cites what it rests on.
        const ids = idsFrom(p.from, run.business), may = ids.length || !p.at.endsWith("citations[].ref") ? ids : run.business.map((r) => r.id);
        if (p.by === "worker" && namesInput(type, p.at, run.business) && !run.business.some((r) => r.record.id === pointsAt(type, p.at) && (r.record.id === "people" ? valuesAt(r.value, "people[].id").includes(p.value) : r.id === p.value))) out.push(`${words}, which is no ${pointsAt(type, p.at)} there is`);
        if (p.by === "reference" && !may.some((x) => same(x, p.value))) out.push(`${words}, which is no ${p.from.join(" or ")} there is`);
        // Words the model gave have to rest on what the specification says they come from, so it was shown each of those.
        if (p.by === "worker" && typeof p.value === "string" && at$(model, p.at).some((x) => same(x, p.value))) out.push(...neverShown(p.from, run, ran.shown[n]!, lacking).map((from) => `${type}.${p.path} rests on ${from}, which the model was never shown`));
      }
    }
  }
  out.push(...strayed(s, before, after));
  return [...new Set(out)];
};
/** Records a run made or changed that its specification does not name. */
const strayed = (s: Writing, before: Files, after: Files): readonly string[] => [...after].flatMap(([f, v]) => {
  if (raisedByRunner(f)) return [];
  const was = before.get(f), w = s.writes.find((x) => x.act !== "ask" && isOf(x.record, f));
  if (!was) return w !== undefined || (isOf(Request, f) && v["from"] === s.activity && s.writes.some((x) => x.act === "ask" && x.record.id === v["wants"])) ? [] : [`${f} was written too, and nothing calls for it`];
  const places = [...new Set([...leavesOf(was), ...leavesOf(v)].map(([at]) => at))].filter((at) => !at.startsWith("provenance") && !same(at$(was, at), at$(v, at)));
  // Beside a field it writes, a list may gain a line with parts of its own. What stood there before stays.
  // A request it raised may say something new until it is answered.
  if (isOf(Request, f) && v["from"] === s.activity && s.writes.some((x) => x.act === "ask" && x.record.id === v["wants"])) return places.every((at) => at === "about" || at === "basis[]") ? [] : [`${f} had its ${places.join(", ")} changed, which is not its to change`];
  const beyond = places.filter((at) => !w || (ruleAt(w, at) === null && (!Object.keys(w.fields).some((p) => stepsIn(p)[0] === stepsIn(at)[0]) || !at$(was, at).every((x) => at$(v, at).some((y) => same(x, y))))));
  return beyond.length ? [`${f} had its ${beyond.join(", ")} changed, which is not its to change`] : [];
});
/** The places of its own records a later run changed, new records included. */
const news = (s: Writing, before: Files, after: Files): readonly { readonly f: string; readonly w: Write; readonly at: string }[] => s.writes.flatMap((w) => [...after].filter(([f, v]) => w.act === "ask" ? isOf(Request, f) && !raisedByRunner(f) && v["wants"] === w.record.id : isOf(w.record, f)).flatMap(([f, v]) => {
  const was = before.get(f);
  if (!was) return [{ f, w, at: "" }];
  return w.act === "ask" ? leavesOf(v).filter(([at, x]) => at === "about" && !at$(was, at).some((y) => same(x, y))).map(([at]) => ({ f, w, at })) : partsOf(w, v).filter((p) => !same(at$(was, p.at), at$(v, p.at))).map((p) => ({ f, w, at: p.at }));
}));

/** Whether the model has other words for a record in the second round, so a record drawn up again can be told from one left alone. */
export const differs = (s: Writing, w: Write): boolean => {
  const business = s.inputs.map((i) => inputIn(s, i, 1)), [old, fresh] = [offered(w, "model", 1, business, TODAY), offered(w, "model", 2, business, TODAY)];
  return partsOf(w, old).some((p) => p.by === "worker" && !same(at$(old, p.at), at$(fresh, p.at)));
};
/** Whether a record has words that rest on an input, so words that are the same in every business can be told. */
export const followsWords = (s: Writing, w: Write): boolean => partsOf(w, offered(w, "model", 1, s.inputs.map((i) => inputIn(s, i, 1)), TODAY)).some((p) => p.by === "worker" && restsOn(p.from).length > 0 && typeof p.value === "string" && p.value.includes(" words of "));

/** Whether a later change to an input can be seen in what the activity writes: a field rests on it, and whoever fills that one has something else to say there. */
export const shows = (s: Writing, type: string, back = false): boolean => {
  const business = s.inputs.map((i) => inputIn(s, i, 1));
  // What it reads there has to say something else by then.
  const i = s.inputs.find((x) => x.record.id === type)!, [one, two] = [inputIn(s, i, 1).value, inputIn(s, i, 2).value];
  const mine = s.writes.find((w) => w.act === "modify" && w.record.id === type);
  const told = (x: string): boolean => x.startsWith(`${type}.`) && !(mine && ruleAt(mine, x.slice(type.length + 1))) && (back || !same(valuesAt(one, x.slice(type.length + 1)), valuesAt(two, x.slice(type.length + 1))));
  // One whose state the activity settles itself stays where the activity put it.
  if (back && s.writes.some((w) => w.act === "modify" && w.record.id === type && "status" in w.fields)) return false;
  return s.writes.some((w) => {
    // A record that was taken back itself is not written again.
    if (w.act === "ask" && w.onlyIf === undefined) return Object.values(w.fields).some((f) => f.from.some(told));
    if (w.act === "ask" || w.onlyIf !== undefined || (back && w.record.id === type)) return false;
    const [old, fresh] = [1, 2].map((n) => offered(w, "person", n as Round, business, TODAY)) as [Record<string, Json>, Record<string, Json>];
    return partsOf(w, old).some((p) => (p.by === "worker" || p.by === "person") && p.from.some(told) && !same(at$(old, p.at), at$(fresh, p.at)));
  });
};

/**
 * Everything the activity does that its specification does not allow, one sentence each; nothing once it is built to it.
 * It runs in an empty business that holds one record of every input. `all: false` stops at the first case with a fault.
 *
 * Not asked here: what becomes of a version a person approved when its input changes, which is not settled; the fields of
 * the record another function writes for a request, which that function answers for; and whether a record says that an input it
 * went on without was missing, because no field is named for it.
 */
export const wrongsOf = async (s: Writing, a: Activity, all = true): Promise<readonly string[]> => {
  const out: string[] = [], none: ReadonlySet<string> = new Set(), first = s.inputs.map((i) => inputIn(s, i, 1));
  const run = (business: readonly Record$[], over: Partial<Run> = {}): Run => ({ business, round: 1, answers: true, now: TODAY, ...over });
  const say = (when: string, found: readonly string[]): boolean => { out.push(...found.map((f) => `${when}: ${f}`)); return !all && out.length > 0; };
  const whole = run(first);

  // 1. With every input there, and with the same again: the second run finds the work done and leaves it alone, though the model has other words ready.
  const twice = await runAlone(s, a, [whole, run(first, { round: 2 })]);
  if (say("with every input there", wrongIn(s, twice, whole, 0, none))) return out;
  if (say("run again with nothing changed", news(s, twice.after[0]!, twice.after[1]!).map((x) => x.at ? `${x.w.record.id}.${x.at} was written over` : `${x.f} was written too`).concat([...twice.held].map((f) => `${f} waits for a person's yes again`)))) return out;

  // 2. With nobody answering, nothing only a person can say is there, and the run asks.
  const personal = s.writes.filter((w) => w.act !== "ask" && w.onlyIf === undefined && Object.values(w.fields).some((f) => settles(f.from) === "person"));
  if (personal.length) {
    const alone = await runAlone(s, a, [{ ...whole, answers: false }]), found: string[] = [];
    if (!alone.asked) found.push("the run does not ask a person");
    for (const w of personal) for (const [f, v] of leftBy(s, w, new Map<string, Record<string, Json>>(first.map((r) => [keptAt(r.record, r.id), r.value])), alone.after[0]!)) {
      const needed = sampleOf(w.record, []).value;
      for (const p of partsOf(w, v)) if (p.by === "person" && !same(at$(first.find((r) => keptAt(r.record, r.id) === f)?.value ?? {}, p.at), [p.value])) {
        // A new record can't be kept without the fields its type requires, so a proposal may stand in one of them until the person has answered. It is never settled by it.
        if (p.at === "status" ? SETTLED.includes(p.value) : !(w.act === "create" && stepsIn(p.at)[0]! in needed)) found.push(`${w.record.id}.${p.at} is ${JSON.stringify(p.value)}, and only a person can say it`);
      }
      if (w.act === "create" && SETTLED.includes(v["status"])) found.push(`the ${w.record.id} is ${String(v["status"])}, and nobody has answered`);
    }
    if (say("with nobody answering", [...new Set(found)])) return out;
  }

  // 3. In another business a year on, what code works out is something else, so nothing is fixed in the program that should be read.
  const second = s.inputs.map((i) => inputIn(s, i, 2)), other = run(second, { round: 2, now: A_YEAR_ON }), there = await runAlone(s, a, [other]);
  const found = [...wrongIn(s, there, other, 0, none)], here = new Map<string, Record<string, Json>>(first.map((r) => [keptAt(r.record, r.id), r.value])), beyond = new Map<string, Record<string, Json>>(second.map((r) => [keptAt(r.record, r.id), r.value]));
  for (const w of s.writes) if (w.act !== "ask") {
    const [x] = leftBy(s, w, here, twice.after[0]!), [y] = leftBy(s, w, beyond, there.after[0]!), model = offered(w, "model", 1, first, TODAY);
    if (x && y) for (const p of partsOf(w, x[1])) {
      const fixed = p.by === "clock" || (p.by === "worker" && restsOn(p.from).length > 0 && typeof p.value === "string" && p.value.includes(" ") && !at$(model, p.at).some((v) => same(v, p.value)));
      if (fixed && at$(y[1], p.at).some((v) => same(v, p.value))) found.push(`${w.record.id}.${p.at} is ${JSON.stringify(p.value)} in every business, and it comes from ${p.from.join(" and ")}`);
    }
  }
  for (const w of s.writes) if (w.act === "ask" && Object.values(w.fields).some((f) => restsOn(f.from).length)) {
    const [x] = leftBy(s, w, here, twice.after[0]!), [y] = leftBy(s, w, beyond, there.after[0]!);
    if (x && y && same(x[1]["about"], y[1]["about"])) found.push(`the request for a ${w.record.id} asks ${JSON.stringify(x[1]["about"])} in every business`);
  }
  if (say("in another business a year on", found)) return out;

  for (const [n, i] of s.inputs.entries()) {
    const type = i.record.id, rest = first.filter((_, m) => m !== n), mine = first[n]!, lacking = new Set([type]);
    // 4. The input is not there, or not good enough.
    for (const [state, rule, business] of [["missing", i.missing, rest], ["not good enough", i.weak, [...rest, { ...mine, value: poorer(i, mine.value) }]]] as const) {
      if (state === "not good enough" && same(business.at(-1), mine)) continue;
      const given = run(business), ran = await runAlone(s, a, [given]), when = `with ${type} ${state}`;
      if (rule.does === "go on") { if (say(when, wrongIn(s, ran, given, 0, lacking))) return out; continue; }
      const before = new Map<string, Record<string, Json>>(business.map((r): [string, Record<string, Json>] => [keptAt(r.record, r.id), r.value]));
      if (say(when, [...s.writes.flatMap((w) => leftBy(s, w, before, ran.after[0]!)).map(([f]) => `${f} was written, and it must wait`), ...strayed(s, before, ran.after[0]!), ...(names(ran.trace, i.record) ? [] : [`the run does not say that it waits for a ${type}`])])) return out;
    }
    // 5. The input changes, or is taken back, after the activity is done.
    const back = takenBack(mine);
    for (const [state, rule, later] of [
      ["changed", i.changed, run([...rest, inputIn(s, i, 2)], { round: 2 })],
      ["taken back", i.takenBack, back ? run([...rest, back], { round: 2 }) : run(rest, { round: 2, gone: [mine] })],
    ] as const) {
      if (rule === i.takenBack && isBack(mine.value["status"])) continue;
      const ran = await runAlone(s, a, [whole, later]), [was, now] = [ran.after[0]!, ran.after[1]!], when = `after ${type} was ${state}`, is = news(s, was, now), wrong: string[] = [];
      if (rule.does === "keep") wrong.push(...is.map((x) => x.at ? `${x.w.record.id}.${x.at} was written over, and it must stay as it is` : `${x.f} was written too`));
      else {
        if (shows(s, type, rule === i.takenBack) && !is.length && !ran.asked && !(rule === i.takenBack && names(ran.trace, i.record) && ran.trace.outcome !== "done")) wrong.push("nothing it wrote was opened again");
        // A person's words are theirs until they say others, and a line that rests on the change does not keep its old words beside new ones.
        for (const { w, f, at } of is) { const by = at ? ruleAt(w, at) : null; if (by && settles(by[1]) === "person" && at !== "status" && !at$(now.get(f)!, at).every((v) => [...at$(offered(w, "person", 1, first, TODAY), at), ...at$(offered(w, "person", 2, first, TODAY), at), PERSON, TODAY].some((x) => same(x, v)))) wrong.push(`${w.record.id}.${at} is not what the person said any more`); }
        for (const w of s.writes) if (w.act === "ask" && is.length) for (const [f, v] of now) if (was.has(f) && isOf(Request, f) && v["wants"] === w.record.id && v["about"] === requested(w, 1)["about"] && Object.values(w.fields).some((x) => restsOn(x.from).includes(type)) && !is.some((x) => x.w === w)) wrong.push(`${f} still asks for what it asked before the change`);
        if (is.length) for (const w of s.writes) if (w.act !== "ask" && w.onlyIf === undefined && !(rule === i.takenBack && w.record.id === type)) {
          const old = offered(w, "model", 1, first, TODAY), fresh = offered(w, "model", 2, later.business, TODAY);
          for (const [f, v] of now) if (isOf(w.record, f)) for (const p of partsOf(w, v)) if (p.by === "worker" && restsOn(p.from).includes(type) && !same(at$(old, p.at), at$(fresh, p.at)) && at$(old, p.at).some((x) => same(x, p.value)) && was.has(f)) wrong.push(`${w.record.id}.${p.at} still says what it said before the change`);
        }
      }
      // What the second run found: what the first one left, less what is gone, and with what changed.
      const stood = new Map<string, Record<string, Json>>(was);
      for (const r of later.gone ?? []) stood.delete(keptAt(r.record, r.id));
      for (const r of later.business) { const f = keptAt(r.record, r.id); stood.set(f, { ...stood.get(f), ...r.value }); }
      wrong.push(...strayed(s, stood, now));
      if (say(when, [...new Set(wrong)])) return out;
    }
  }
  return out;
};
export { offered, takenBack, TODAY };
