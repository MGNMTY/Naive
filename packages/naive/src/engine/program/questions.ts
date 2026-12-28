// What the open runs of a business ask a person, one entry for each record asked about, so any door can list the questions
// and take an answer to the one a person read. A question is named by a short code made from what it says: once it is
// answered, or the record it asks about is written again, the code names nothing, so an answer sent twice, or sent to a
// question that changed, reaches nobody.

import { createHash } from "node:crypto";
import { Effect } from "effect";
import type { OpenRun } from "../../core/effect/durable.ts";
import { validateValue } from "../../records/validate.ts";
import type { ProgramFact } from "./facts.ts";
import { Keeper } from "./keeper.ts";
import { fieldsOf, plainOf, type StateAsk, theirs, toolId, toolText } from "./lacks.ts";
import { bothCheck, standIn, type Checks } from "./looked-at.ts";
import { readProgramFacts } from "./read-facts.ts";
import type { AskedRecord, Question, Said, TraceLine, WaitAnswer } from "./run.ts";

/** One question put to a person: a yes or a no to one record, or whether a run out of tries should try again. */
export type Asked =
  | (Omit<Extract<Question, { kind: "confirm" }>, "records"> & { readonly record: AskedRecord; /** Fields that are taken though the question doesn't name them: any the record may have, on a question about one that is missing. */ readonly may?: readonly string[] })
  | Extract<Question, { kind: "retry" }>;
/** On a question about something a run lacks: which processes' activities wait on it, and the day a person said they do not have it yet. */
export type Lacking = { readonly waits: readonly string[]; readonly later: string | null; readonly tool: boolean; /** Whether nobody here can do anything about it, so it is told and not asked. */ readonly told?: true; /** The one question about a missing record this belongs to. */ readonly state?: Wanted; /** Whether the record is there and only lacks something. */ readonly there?: true };

/** A question that waits, with the process and the record its run is for, and since when. `freed` names a record written since that lets it go on unanswered. */
export type OpenQuestion = {
  readonly code: string; readonly program: ProgramFact; readonly subject: string | null; readonly activity: string; readonly task: string | null;
  readonly run: string; readonly wait: string; readonly since: string; readonly freed: string | null; readonly asks: Asked; readonly lacks?: Lacking;
  /** The same question as each other run that waits on the record asks it, so its code answers it too. */
  readonly also?: readonly OpenQuestion[];
};

/** A question's code: 5 letters and digits, with none that read alike. Pure. */
const codeOf = (parts: readonly unknown[]): string => {
  const letters = "23456789abcdefghjkmnpqrstuvwxyz", hash = createHash("sha256").update(JSON.stringify(parts)).digest();
  return [...hash.subarray(0, 5)].map((b) => letters[b % letters.length]).join("");
};

const capital = (s: string): string => s.replace(/^./, (c) => c.toUpperCase());

/** What a question about a record says first: that the first one is not there yet, that one more is needed, or which one lacks something. */
const saysOf = (s: StateAsk): string => {
  const type = plainOf(s.type).replace(/^the /, "");
  if (s.there === undefined) return `${capital(plainOf(s.type))} is not written down yet, and only a person can give the first one.`;
  if (s.there === null) return `Another ${type} is needed beside what is there.`;
  const named = ["title", "name", "statement", "who"].map((k) => s.value[k]).find((v): v is string => typeof v === "string");
  return `The ${type} ${named === undefined ? s.there : `"${named}" (${s.there})`} is there, and does not say yet what the waiting work needs.`;
};
/** What a state the waiting work wants asks of the record besides, by its schema, for the first value that would do. Pure. */
const alsoNeeds = (s: StateAsk, asks: Checks): readonly string[] => {
  const fields = fieldsOf(s.schema), was: Readonly<Record<string, unknown>> = { ...Object.fromEntries(s.fill.map((k) => [k, standIn(fields[k])])), id: "x", ...s.value };
  const lacks = (value: Readonly<Record<string, unknown>>): readonly string[] => faults(s.schema, value).flatMap((f) => /^\(root\): '(.+)' is a required property$/.exec(f)?.[1] ?? []);
  const with_ = { ...was, ...Object.fromEntries((asks.checks ?? []).map((x) => [x.field, x.has?.[0] ?? standIn(fields[x.field])])) }, before = lacks(was);
  return lacks(with_).filter((k) => k !== "venture" && !before.includes(k));
};
const checked = (s: StateAsk, asks: Checks): readonly string[] => [...(asks.checks ?? []).map((x) => x.field), ...alsoNeeds(s, asks)];
const listOf = (words: readonly string[]): string => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)!}`);
/** What the waiting work wants of a missing record besides that it is there, or nothing (./looked-at.ts). */
const goesOnOnce = (s: StateAsk, asks: Checks): string => [
  ...(asks.until?.length ? [` The work that waits goes on once ${asks.until.join(", and once ")}.`] : []),
  ...(asks.checks ?? []).flatMap((x) => (x.has ? [` Its ${x.field} has to be ${x.has.join(" or ")}.`] : [])),
  ...(alsoNeeds(s, asks).length ? [` For that it also needs ${listOf(alsoNeeds(s, asks))}.`] : []),
].join("");

/** One question about a missing record: what every run that shares it checks in it, and those runs' own asks. One about a record that is there is one run's own. */
type Wanted = { readonly asks: Checks; readonly of: ReadonlySet<StateAsk>; readonly place: string; readonly there: StateAsk["there"] };
/** Puts one run's ask with the first question about that record that both can be answered by, or makes it a question of its own. */
const want = (wanted: Wanted[], s: StateAsk): void => {
  for (const [i, w] of wanted.entries()) {
    const asks = w.place === s.place && w.there === undefined && s.there === undefined ? bothCheck(w.asks, s) : null;
    if (asks) { wanted[i] = { ...w, asks, of: new Set([...w.of, s]) }; return; }
  }
  wanted.push({ place: s.place, there: s.there, asks: bothCheck({}, s)!, of: new Set([s]) });
};
/** The line of a run's trace that holds the question it waits on. Pure. */
const lineOf = ({ waits }: OpenRun): TraceLine | undefined => (waits?.lines as readonly TraceLine[] | undefined)?.findLast((l) => l.wait === waits?.wait);

/** Every question that waits on a person, in the order of the processes, or those of one process. */
export const openQuestions = Effect.fnUntraced(function* (dir: string, only: { readonly process?: string | undefined; readonly subject?: string | undefined } = {}) {
  const { programs } = yield* readProgramFacts(), keeper = (yield* Keeper)(dir), out: OpenQuestion[] = [], open = yield* keeper.runs.list();
  // Read over every open run, so one process's own question asks for all that another one checks in the same record too.
  const wanted: Wanted[] = [];
  for (const r of open) {
    const q = lineOf(r)?.question;
    // A record another run's answer has written since is not asked for again, so a second answer never writes over the first.
    if (q?.kind === "lacks") for (const s of q.records) if (s.there !== undefined || !(yield* keeper.read(s.place)).length) want(wanted, s);
  }
  for (const r of open) {
    const cut = r.name.indexOf("#"), subject = r.name.slice(cut + 1) || null;
    const program = programs.find((p) => p.process === r.name.slice(0, cut));
    if (!program || !r.waits || (only.process ?? program.process) !== program.process || (only.subject ?? subject) !== subject) continue;
    const { wait, since } = r.waits, line = lineOf(r), q = line?.question;
    if (!line || !q) continue;
    const at = { program, subject, activity: line.activity, task: line.task ?? null, run: r.id, wait, since, freed: yield* keeper.runs.freed(r.waits) };
    if (q.kind === "retry") { out.push({ ...at, code: codeOf([r.id, wait]), asks: q }); continue; }
    if (q.kind === "lacks") {
      const back = (x: { readonly back?: string }) => (x.back === undefined ? {} : { back: x.back });
      for (const s of q.records) {
        const w = wanted.find((x) => x.of.has(s)), had = out.findIndex((x) => w !== undefined && x.lacks?.state === w), first = out[had];
        if (!w) continue;
        const more = checked(s, w.asks), fill = [...new Set([...s.fill, ...more])], text = `${saysOf(s)}${goesOnOnce(s, w.asks)}`;
        const own: OpenQuestion = { ...at, code: codeOf([r.id, s.place, s.value, s.back ?? null]), lacks: { waits: s.waits, later: s.later ?? null, tool: false, state: w, ...(s.there ? { there: true as const } : {}) },
          asks: { kind: "confirm", text, type: s.type, schema: s.schema, fill, ...(w.asks.checks ? { mayFill: more.filter((k) => !s.fill.includes(k)) } : {}), may: Object.keys(fieldsOf(s.schema)).filter((k) => k !== "id" && k !== "venture"), why: false,
            record: { id: s.place, value: s.value, ...back(s), ...(s.gave?.length ? { gave: s.gave } : {}) } } };
        // Several runs may wait on one record. It is asked for once, and the question names all of them and keeps each one's own.
        if (first?.lacks) out[had] = { ...first, lacks: { ...first.lacks, later: first.lacks.later ?? s.later ?? null, waits: [...new Set([...first.lacks.waits, ...s.waits])] }, also: [...(first.also ?? []), own] };
        else out.push(own);
      }
      for (const t of q.tools) out.push({ ...at, code: codeOf([r.id, t.lack, t.back ?? null, t.seen]), lacks: { waits: t.waits, later: t.later ?? null, tool: true, ...(theirs(t.lack) ? {} : { told: true as const }) }, asks:
        { kind: "confirm", text: toolText(t.lack), type: "tool", schema: null, ...(t.lack.tool === "search" && theirs(t.lack) ? { fill: ["service"], mayFill: ["service"] } : { fill: [] }), why: false, record: { id: toolId(t.lack.tool), value: {}, ...back(t) } } });
      continue;
    }
    const { records, ...rest } = q;
    // The code leaves out which time the run asks, so a question about one record stands while another is answered.
    for (const record of records) out.push({ ...at, code: codeOf([r.id, line.task, record.id, record.value, record.back ?? null]), asks: { ...rest, record } });
  }
  return out.toSorted((a, b) => programs.indexOf(a.program) - programs.indexOf(b.program) || (a.subject ?? "").localeCompare(b.subject ?? ""));
});

/** One line that says how many questions wait and where to answer them, or null when none does, for the commands a person already reads. */
export const waitingLine = Effect.fnUntraced(function* (dir: string) {
  // One a person put off is still open, and is not put again.
  const n = (yield* openQuestions(dir)).filter((q) => !q.lacks?.later && !q.lacks?.told).length;
  return n ? `${n === 1 ? "1 question waits" : `${n} questions wait`} on you: naive process shows ${n === 1 ? "it" : "them"} and how to answer.` : null;
});

/** The question a code names, as the run that showed the code asks it, or null when none or more than one has it. Pure. */
export const questionOf = (questions: readonly OpenQuestion[], code: string): OpenQuestion | null => {
  const found = questions.flatMap((q) => [q, ...(q.also ?? [])]).filter((q) => q.code === code.toLowerCase());
  return found.length === 1 ? found[0]! : null;
};

/** A person's answer to one question, as the run takes it. Pure. */
export const answerTo = (q: OpenQuestion, said: Said | "retry" | "end", by: string): WaitAnswer =>
  typeof said === "string" ? { run: q.run, wait: q.wait, answer: said }
    : { run: q.run, wait: q.wait, answer: said.answer, by, records: q.asks.kind === "confirm" ? { [q.asks.record.id]: said } : {} };

/** The fields a yes still needs. Pure. */
export const missing = (q: Asked): readonly string[] => q.kind === "confirm" ? q.fill.filter((k) => !q.mayFill?.includes(k) && (q.record.value[k] === undefined || q.record.value[k] === null)) : [];

/** One change a person typed: where, as `owner` or `targets.t1.at_least`, and the words. */
export type Change = readonly [path: string, text: string];

const isObject = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);
/** What a list's lines are called: their ids, or their places from 1. A line with an id answers to its place too. Pure. */
export const linesOf = (list: readonly unknown[]): readonly string[] => list.map((x, i) => isObject(x) && typeof x["id"] === "string" ? x["id"] : String(i + 1));

/** A value with one part of it replaced, or taken out when `next` is undefined, or why there is no such part. Pure. */
const put = (value: unknown, [key, ...rest]: readonly string[], next: unknown, at: string): { readonly value: unknown } | { readonly why: string } => {
  if (key === undefined) return { value: next };
  if (Array.isArray(value)) {
    const names = linesOf(value), n = names.includes(key) ? names.indexOf(key) : /^\d+$/.test(key) ? Number(key) - 1 : -1;
    if (n < 0 || n >= value.length) return { why: `${at} has no ${key}. It has ${names.join(", ") || "nothing in it"}` };
    const got = put(value[n], rest, next, `${at}.${key}`);
    return "why" in got ? got : { value: got.value === undefined ? value.toSpliced(n, 1) : value.with(n, got.value) };
  }
  if (value !== undefined && !isObject(value)) return { why: `${at} has no parts, so ${key} cannot be set in it` };
  const got = put(value?.[key], rest, next, at ? `${at}.${key}` : key);
  if ("why" in got) return got;
  const { [key]: _was, ...others } = (value ?? {}) as Record<string, unknown>;
  return { value: got.value === undefined ? others : { ...others, [key]: got.value } };
};

const faults = (schema: string | null, value: unknown): readonly string[] => {
  const v = schema === null ? null : validateValue(schema, value);
  return v === null || v.status === 0 ? [] : (v.stdout || v.stderr).trim().split("\n");
};

/**
 * What a person fills in with a yes, from the changes they typed, or why one cannot stand. Words are read as the record's
 * schema wants them: a number where it wants a number, a list where it wants a list (one entry each time a field is
 * given), else as text, where the last one given stands. Nothing after the `=` takes the part out, or takes back a
 * field they gave with an answer that was sent back. Pure.
 */
export const fillOf = (q: Extract<Asked, { kind: "confirm" }>, changes: readonly Change[]): { readonly fill: Readonly<Record<string, unknown>> } | { readonly why: string } => {
  let value: Readonly<Record<string, unknown>> = q.record.value;
  const before = faults(q.schema, value), fields = new Set<string>(), undone = new Set<string>();
  // What only stands beside another change, such as a state that needs more of the record, is tried again after that one.
  let left = [...new Set(changes.map(([at]) => at))], again: string[] = [], first: string | null = null;
  while (left.length) {
    const path = left.shift()!;
    const keys = path.split("."), words = changes.filter(([at]) => at === path).map(([, t]) => t), last = words.at(-1)!, one = words.length === 1 ? last : null;
    if (!q.fill.includes(keys[0]!) && !q.may?.includes(keys[0]!)) return { why: q.fill.length ? `${keys[0]} is not asked for here. You may fill in ${q.fill.join(", ")}` : `Nothing is to be filled in here, so ${keys[0]} is not taken` };
    if (one === "" && keys.length === 1 && q.record.gave?.includes(path)) { undone.add(path); continue; }
    if (one === "" && keys.length === 1) return { why: `${path} needs something after the =` };
    const read = jsonOf(last), alone = [...(read === undefined ? [] : [read]), last], meant = typeof read === "object" && read !== null ? read : last;
    // A field given more than once is a list, and so is one whose words are parted by commas where the schema wants one, or, where the schema wants one value, the last one given.
    const tries: readonly unknown[] = one === "" ? [undefined] : one === null ? [words, ...alone] : [...alone, [one], ...(one.includes(",") ? [one.split(",").map((w) => w.trim()).filter((w) => w !== "")] : [])];
    let taken: Readonly<Record<string, unknown>> | null = null, why = "", said = one ?? last;
    for (const next of tries) {
      const got = put(value, keys, next, "");
      if ("why" in got) return got;
      const wrong = faults(q.schema, got.value).filter((f) => !before.includes(f));
      if (!wrong.length) { taken = got.value as Readonly<Record<string, unknown>>; break; }
      const says = wrong[0]!.replace(/^\S+: /, "");
      if (next === words || (one !== null && Array.isArray(next) && next !== read && why.endsWith("'array'"))) why = says;
      else if (next === undefined || next === meant) { if (one === null && says.endsWith("'array'")) said = words.join(", "); else why = says; }
    }
    if (taken) { value = taken; fields.add(keys[0]!); if (again.length) { left = [...left, ...again]; again = []; first = null; } continue; }
    again.push(path);
    first ??= `${path} cannot be ${said || "left out"}: ${why}`;
  }
  if (first !== null) return { why: first };
  return { fill: Object.fromEntries([...[...undone].map((k) => [k, null] as const), ...[...fields].map((k) => [k, value[k]] as const)]) };
};
const jsonOf = (text: string): unknown => { try { return JSON.parse(text) as unknown; } catch { return undefined; } };
