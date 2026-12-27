// Builds an activity from what a person agreed it writes (./writing.ts). The agreed specification says which records and
// fields, where each value comes from, and what to do about an input that is not there or changes. The activity's own
// folder adds only what is its own: which records its work calls for, the words the model is asked in, and the question a
// person is asked. So a rule every one of these activities keeps is written once, here:
//
//   - code picks the work and shows the model only the records and fields that work rests on;
//   - the day, a reference and a new record's first state are settled by code, never taken from a model;
//   - what only a person can say is left out until they say it, and asked for;
//   - a record that is there and whole is left alone, so running again writes nothing.
//
// A program that holds one of these says `behind: true`, so it is told which of its records rest on an older input. The
// specification says for each input whether that opens the work again.
import { Refused } from "../../core/effect/errors.ts";
import { valuesAt } from "../../core/field-path.ts";
import { create, modify, modifyRaised, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { leaving } from "../../engine/program/ask-first.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { type About, requestIdFor } from "../../engine/program/request-id.ts";
import { activity, type Activity, type Brief, type Facts, type GenerateTask, type Rec, type Task, task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import type { Json } from "../../records/validate.ts";
import { filled } from "./accept-writing.ts";
import { isJson, leavesOf, type Node, pointsAt, put, stepsIn, without, wrongWith } from "./samples.ts";
import { firstOf, nodeAt, requiredOf } from "./schema-at.ts";
import { A_PERSON, type InputRule, THE_CLOCK, THE_RUN, type Write, type Writing } from "./writing.ts";

type Fields = Readonly<Record<string, unknown>>;

/**
 * One record the work calls for: its id, and the input records it rests on. For a request, `about` is the id the record wanted
 * should have. Where the want is about a record that stands, `on` names that one, and the request is named after it instead.
 */
export type Item = { readonly about: string; readonly on?: About; readonly from: readonly (readonly [RecordHandle, readonly Rec[]])[]; readonly settled?: Fields };
/** The input records that are good enough to work from, by type. */
export type Read = (_: RecordHandle) => readonly Rec[];

/** What an activity's own folder says about one of the records it writes. */
export type Part = {
  /** What the model is asked to do, in a few sentences. What each field holds is taken from the specification. */
  readonly prompt: string;
  /** The records the work calls for today, each with the inputs it rests on. Code works this out and never a model. */
  readonly items: (_read: Read, _f: Facts) => readonly Item[];
  /**
   * How the ids of the records this makes begin, where a record of the type is also written by another process. Each process is held
   * to its own beginnings, so two of them never meet on one record. A request needs none: its name says what is wanted, and what about.
   */
  readonly named?: readonly [string, ...string[]];
  /** What it means that nothing calls for one, where that is a good answer, such as "every release was approved". Left out, the activity is not done until something does. */
  readonly none?: string;
  /** What is wrong with a draft that neither its schema nor its references can say, or null. */
  readonly refuse?: (_draft: Fields, _item: Item) => string | null;
  /** Whether a new record waits for a person before it exists, because it can't be kept without their part and has no state that would say so. */
  readonly first?: true;
  /** The question a person is asked for what only they can say. */
  readonly question?: string;
  /** The fields their yes sets besides what they fill in, such as the state a decision reaches. */
  readonly yes?: (_r: Rec, _f: Facts, _by: string) => Fields;
  /** The day a field takes where it is not the day of the run, such as the end of a period or the day to look back. */
  readonly days?: Readonly<Record<string, (_f: Facts, _item: Item) => string>>;
  /**
   * Whether a record already holds what the model adds, and what the person says. A filled field counts where these are left
   * out. They are for a list that may hold lines of somebody else, and for a field that is filled before the work begins.
   */
  readonly written?: (_r: Rec, _item: Item) => boolean;
  readonly said?: (_r: Rec, _item: Item) => boolean;
};
export type How = { readonly title: string; readonly parts: Readonly<Record<string, Part>> };

const of = (f: Facts, r: RecordHandle): readonly Rec[] => f.records.get(placeOf(r)) ?? [];
const top = (path: string): string => stepsIn(path)[0]!;

/** Whether a record says what calls for the activity. */
const called = (i: InputRule, r: Rec): boolean => Object.entries(i.calls ?? {}).every(([p, v]) => valuesAt(r.value, p).includes(v));
/** Whether it does, and holds every field the work needs. */
const good = (i: InputRule, r: Rec): boolean => i.enough.fields.every((p) => filled(r.value, p)) && called(i, r);

/** The record a request is about: the one it names, or else the record wanted, under the id it should have. So two wants for one type stay two. */
const subjectOf = (wants: RecordHandle, item: Item): About => item.on ?? { type: wants, id: item.about };

/** The states that say a record was taken back, across the types IT reads. */
const TAKEN_BACK: ReadonlySet<string> = new Set(["retired", "withdrawn", "cancelled", "dropped", "superseded", "deleted", "revoked", "void", "disposed", "suspended", "not-applicable"]);
/**
 * The types of the inputs a record of this activity rests on that have changed since, or are gone, where the specification says that this
 * opens the work again. The activity's own change to an input opens nothing, or its work would call for itself again. Work that was
 * already done again on the newer version isn't done once more, though the person whose words rest on the older one is still asked.
 */
const movedUnder = (s: Writing, item: Item, f: Facts, place: string, id: string, who: "worker" | "person"): readonly string[] => (f.behind ?? []).flatMap((b) => {
  const i = b.element === s.activity && b.place === place && b.id === id ? s.inputs.find((x) => placeOf(x.record) === b.record) : undefined;
  if (i === undefined || b.by === s.activity || (who === "worker" && b.redone)) return [];
  const stands = of(f, i.record).find((r) => r.id === b.input), back = b.now === null || TAKEN_BACK.has(String(stands?.value["status"]));
  // The runner names every record of a type that was read. Where this work rests on others of the type, one it leaves out opens nothing.
  const rests = item.from.flatMap(([t, rs]) => t.id === i.record.id ? rs : []);
  if (!back && rests.length && !rests.some((r) => r.id === b.input)) return [];
  return (back ? i.takenBack : i.changed).does === "open again" ? [i.record.id] : [];
});

type Settles = "person" | "clock" | "reference" | "model";
/** Who settles a field, from where its value comes from. */
const settles = (from: readonly string[]): Settles => from.includes(A_PERSON) ? "person" : from.includes(THE_RUN) ? "model"
  : from.every((x) => x === THE_CLOCK) ? "clock" : from.every((x) => x.endsWith(".id")) ? "reference" : "model";
const fieldsBy = (w: Write, by: Settles): readonly string[] => Object.entries(w.fields).filter(([, x]) => settles(x.from) === by).map(([p]) => p);
/** The person who said yes, and when, are known only once they have. */
const isSigner = (p: string): boolean => /(^|[._])approved_by$|(^|[._])(decided|judged|agreed|signed)_by$/.test(p);
const isSignedOn = (p: string): boolean => /(^|[._])(approved|decided|judged|agreed|signed)_(at|on)$/.test(p);

/** The day of the run in the form a field takes it. */
const dayFor = (s: Node, today: string): Json => {
  if (s["format"] === "date-time") return new Date(today).toISOString();
  const pattern = typeof s["pattern"] === "string" ? new RegExp(s["pattern"], "u") : null;
  return [today.slice(0, 10), today.slice(0, 7), today.slice(0, 4)].find((x) => !pattern || pattern.test(x)) ?? today;
};

/** Every word at a path, those of a list one by one. */
const wordsAt = (value: unknown, path: string): readonly string[] => valuesAt(value, path).flatMap((v) => leavesOf(v).map(([, x]) => x)).filter((x): x is string => typeof x === "string");
/** The ids a reference may name: those of the records this work rests on. */
const mayName = (item: Item, from: readonly string[]): readonly string[] => item.from.flatMap(([t, rs]) => from.filter((x) => x.startsWith(`${t.id}.`)).flatMap((x) => rs.flatMap((r) => x === `${t.id}.id` ? [r.id] : wordsAt(r.value, x.slice(t.id.length + 1)))));
const shownIds = (item: Item): readonly string[] => item.from.flatMap(([, rs]) => rs.map((r) => r.id));

/** The value with one path left out, and with whatever can't stand without it left out as well. */
const cut = (w: Write, value: Record<string, Json>, path: string): Record<string, Json> => {
  const steps = stepsIn(path), was = wrongWith(w.record, value).length;
  const tries = steps.map((_, n) => without(value, steps.slice(0, steps.length - n)) as Record<string, Json>);
  return tries.find((v) => wrongWith(w.record, v).length <= was) ?? value;
};

/** The rule a place of a record falls under: its own, or the one of the part it is in. */
const ruleAt = (w: Write, at: string): readonly [string, readonly string[]] | null => {
  const p = Object.keys(w.fields).filter((f) => at === f || at.startsWith(`${f}.`) || at.startsWith(`${f}[]`)).toSorted((x, y) => y.length - x.length)[0];
  return p === undefined ? null : [p, w.fields[p]!.from];
};
/** The list a field is a part of, as `classes[]`, or null when it is part of none. */
const listOf = (p: string): string | null => p.includes("[].") ? p.slice(0, p.lastIndexOf("[].") + 2) : null;
/** Whether a day follows what a person says, so it is set with their yes: the day they signed, or a day in a line that only they fill. */
const followsYes = (w: Write, p: string): boolean => {
  const list = listOf(p), beside = list === null ? [] : Object.entries(w.fields).filter(([q]) => q !== p && listOf(q) === list);
  return isSignedOn(p) || (beside.length > 0 && beside.every(([, x]) => settles(x.from) === "person"));
};
/** Sets one field in every line of its list that `take` picks, or in the record itself. */
const setIn = (value: Json | undefined, steps: readonly string[], to: Json, take: (_line: Readonly<Record<string, Json>>) => boolean): Json | undefined => {
  const [k, ...more] = steps;
  if (Array.isArray(value)) return value.map((x) => setIn(x, steps, to, take)!);
  if (k === undefined || (value !== undefined && !isJson(value))) return value;
  const o: Record<string, Json> = isJson(value) ? value : {};
  if (more.length === 0) return take(o) ? { ...o, [k]: to } : o;
  // A list with no line gets none for the sake of a day.
  const next = setIn(o[k], more, to, take);
  return next === undefined ? o : { ...o, [k]: next };
};
const empty = (v: unknown): boolean => v === undefined || v === null || v === "";

/** What is wrong with the references of a draft, or null: each names a record the work was shown. */
const strays = (w: Write, item: Item, draft: Rec): string | null => {
  for (const [at, given] of leavesOf(draft.value)) {
    const rule = ruleAt(w, at), to = pointsAt(w.record.id, at);
    if (rule === null || typeof given !== "string") continue;
    const by = settles(rule[1]);
    if (by !== "reference" && by !== "model") continue;
    const own = by === "reference" ? mayName(item, rule[1]) : to === undefined ? [] : mayName(item, [to === "people" ? "people.people[].id" : `${to}.id`]);
    const may = own.length === 0 && by === "reference" && at.endsWith("citations[].ref") ? shownIds(item) : own;
    // A field that also takes plain words may say what no record holds yet.
    if (by === "model" && given.trim().includes(" ")) continue;
    if (may.length && !may.includes(given)) return `${at} names ${JSON.stringify(given)}, and it may name only ${may.join(", ")}`;
  }
  return null;
};

/**
 * What a draft makes of a part that stands: the fields the write names are the draft's, and everything else stays. Lines of a
 * list are matched by their id, or by their place where they have none, and a line the draft leaves out stays as well.
 */
const over = (w: Write, stood: Json | undefined, given: Json, at: string): Json => {
  if (stood === undefined || Object.keys(w.fields).includes(at)) return given;
  if (Array.isArray(stood) && Array.isArray(given)) {
    if (Object.keys(w.fields).includes(`${at}[]`)) return given;
    const named = stood.every((x) => isJson(x) && typeof x["id"] === "string"), match = (g: Json, n: number): number => named && isJson(g) ? stood.findIndex((x) => isJson(x) && x["id"] === g["id"]) : n < stood.length ? n : -1;
    const taken = new Map(given.map((g, n) => [match(g, n), g] as const).filter(([n]) => n >= 0));
    return [...stood.map((x, n) => taken.has(n) ? over(w, x, taken.get(n)!, `${at}[]`) : x), ...given.filter((g, n) => match(g, n) < 0)];
  }
  if (!isJson(stood) || !isJson(given)) return ruleAt(w, at) ? given : stood;
  return { ...stood, ...Object.fromEntries(Object.entries(given).flatMap(([k, x]) => { const to = at ? `${at}.${k}` : k; return ruleAt(w, to) || Object.keys(w.fields).some((p) => p.startsWith(`${to}.`) || p.startsWith(`${to}[]`)) ? [[k, over(w, stood[k], x, to)] as const] : stood[k] === undefined ? [[k, x] as const] : []; })) };
};

/** The line of a list that stood, by its id, or by its place where the lines have none. */
const lineOf = (line: Json, n: number, stood: readonly Json[]): Json | undefined =>
  isJson(line) && typeof line["id"] === "string" ? stood.find((x) => isJson(x) && x["id"] === line["id"]) : stood[n];
/** A value whose field at one path says what it said where it stood, line by line, and is left out where nothing stood. */
const asStood = (value: Json, stood: Json | undefined, steps: readonly string[]): Json | undefined => {
  if (steps.length === 0) return stood;
  if (Array.isArray(value)) return value.map((x, n) => asStood(x, lineOf(x, n, Array.isArray(stood) ? stood : []), steps) ?? x);
  if (!isJson(value)) return value;
  const [k, ...more] = steps as [string, ...string[]], was = isJson(stood) ? stood[k] : undefined, { [k]: now, ...rest } = value;
  const next = more.length === 0 ? was : now === undefined ? undefined : asStood(now, was, more);
  return next === undefined ? rest : { ...rest, [k]: next };
};

/** What code settles in a draft that passed: the day, what has nothing to name, a first state, and that nobody has said the person's part yet. */
const settled = (s: Writing, w: Write, part: Part, item: Item, d: Rec, f: Facts, was: Rec | undefined): Rec => {
  let v = d.value as Record<string, Json>;
  // Beside the fields it writes, what stood in a record stays.
  if (was) for (const k of new Set(Object.keys(w.fields).map(top))) {
    const stood = was.value[k] as Json | undefined;
    if (stood !== undefined && v[k] !== undefined) v = { ...v, [k]: over(w, stood, v[k], k) };
  }
  for (const p of fieldsBy(w, "clock")) {
    const to = dayFor(nodeAt(w.record, p), part.days?.[p]?.(f, item) ?? f.today), k = stepsIn(p).at(-1)!, list = listOf(p);
    if (followsYes(w, p)) {
      // The day a person's yes set stays in the lines that stood.
      const kept = was?.value[top(p)] as Json | undefined;
      v = list === null ? cut(w, v, p) : kept !== undefined && v[top(p)] !== undefined ? { ...v, [top(p)]: asStood(v[top(p)]!, kept, stepsIn(p).slice(1)) } as Record<string, Json> : v;
      continue;
    }
    // A line that stood keeps its day.
    const stood = list === null || !was ? [] : leavesOf(was.value).filter(([at]) => at === p).map(([, x]) => x);
    v = list === null ? put(v, p, to) as Record<string, Json> : setIn(v, stepsIn(p), to, (line) => empty(line[k]) || !stood.includes(line[k]!)) as Record<string, Json>;
  }
  for (const p of fieldsBy(w, "reference")) if (!mayName(item, w.fields[p]!.from).length && !p.endsWith("citations[].ref")) v = cut(w, v, p);
  // A record of a type the work reads and does not have can't be named either.
  for (const [at] of leavesOf(v)) { const to = pointsAt(w.record.id, at), rule = ruleAt(w, at); if (to !== undefined && rule && settles(rule[1]) === "model" && s.inputs.some((i) => i.record.id === to) && !item.from.some(([r, rs]) => r.id === to && rs.length)) v = cut(w, v, rule[0]); }
  for (const p of w.later ?? []) v = without(v, [p]) as Record<string, Json>;
  for (const p of fieldsBy(w, "person")) if (p !== "status") {
    const k = top(p), stood = was?.value[k] as Json | undefined;
    if (stood === undefined) { v = cut(w, v, p); continue; }
    if (v[k] === undefined) continue;
    const next = { ...v, [k]: asStood(v[k]!, stood, stepsIn(p).slice(1)) } as Record<string, Json>;
    // A new line that can't stand without the person's part waits for them, and the lines that stood are kept.
    v = wrongWith(w.record, next).length > wrongWith(w.record, was!.value as Json).length ? { ...v, [k]: stood } : next;
  }
  if ("status" in w.fields) {
    const { status, ...rest } = v, stood = was?.value["status"] as Json | undefined;
    if (!was) v = { ...rest, status: firstOf(w.record, "status")! };
    // One this activity made keeps the state it has reached: working it out again moves nothing on.
    else if (w.act === "create" || settles(w.fields["status"]!.from) === "person") v = stood === undefined ? rest : { ...rest, status: stood };
    else v = status === undefined ? rest : { ...rest, status };
  }
  return { ...d, value: { ...v, ...(item.settled as Record<string, Json> | undefined) } };
};

/** What the model is shown for one record: the fields the specification names of each input, and which inputs were not there. */
const shown = (s: Writing, w: Write, item: Item, f: Facts, was: Rec | undefined): Record<string, unknown> => {
  const rests = Object.values(w.fields).flatMap((x) => x.from);
  const inputs = Object.fromEntries(item.from.map(([r, rs]) => {
    const rule = s.inputs.find((i) => i.record.id === r.id), keys = new Set([...rests.filter((x) => x.startsWith(`${r.id}.`)).map((x) => top(x.slice(r.id.length + 1))), ...(rule?.enough.fields ?? []).map(top), ...Object.keys(rule?.calls ?? {}).map(top)]);
    return [r.id, rs.map((x) => ({ id: x.id, ...Object.fromEntries(Object.entries(x.value).filter(([k]) => keys.has(k))) }))];
  }));
  const lacking = s.inputs.flatMap((i) => { const rs = of(f, i.record); return rs.length === 0 ? [i.missing.says] : rs.some((r) => good(i, r)) ? [] : [i.weak.says]; });
  return { ...inputs, ...(was ? { stands: was.value } : {}), ...(lacking.length ? { not_there: lacking } : {}) };
};

const PLAIN = "Use only what the inputs say. Where they do not say it, say that plainly, and never make up a name, a figure or a date. Write short plain sentences a founder can read.";
const promptOf = (s: Writing, w: Write, part: Part): { readonly id: string; readonly text: string } => {
  const mine = Object.entries(w.fields).filter(([p, x]) => settles(x.from) !== "clock" && settles(x.from) !== "person" && !w.later?.includes(top(p))), theirs = fieldsBy(w, "person");
  return {
    id: `it/${s.activity}/${w.act}-${w.record.id}`,
    text: [part.prompt, PLAIN, w.act === "ask" ? `Another function writes the ${w.record.id}. In about, say what is needed, so that they can write it from your words alone. Cover:` : "What each field holds:",
      ...Object.entries(w.act === "ask" ? w.fields : Object.fromEntries(mine)).map(([p, x]) => `- ${p}: ${x.says}`),
      ...(w.act !== "ask" && theirs.length ? [`Leave these out, because only a person can say them: ${theirs.join(", ")}.`] : []),
      ...(w.act === "ask" && theirs.length ? [`Say that these are for a person to settle, and do not settle them: ${theirs.join(", ")}.`] : [])].join("\n"),
  };
};

/** The activity a specification and its own folder's words make. */
export const asSpecified = (s: Writing, how: How): Activity => {
  const changes = new Map(s.writes.flatMap((w) => w.act === "modify" ? [[w.record.id, w] as const] : []));
  /** Whether this activity has done its part on an input, so it no longer says what called for the work. */
  const movedOn = (i: InputRule, x: Rec): boolean => { const w = changes.get(i.record.id); return w !== undefined && Object.keys(w.fields).every((p) => filled(x.value, p)); };
  /** The records to work from: those that call for the work, and those this activity has moved on itself, which are whole by then. */
  const read = (f: Facts): Read => (r) => {
    const i = s.inputs.find((x) => x.record.id === r.id);
    if (!i) return [];
    const enough = (x: Rec): boolean => i.weak.does === "go on" || i.enough.fields.every((p) => filled(x.value, p));
    return of(f, r).filter((x) => (enough(x) && called(i, x)) || movedOn(i, x));
  };
  const partOf = (w: Write): Part => {
    const part = how.parts[w.record.id];
    if (!part) throw new Refused({ rule: "program-definition", message: `${s.activity} is to write a ${w.record.id}, and its folder does not say how` });
    return part;
  };
  const idFor = (w: Write, item: Item): string => w.act === "ask" ? requestIdFor(w.record, subjectOf(w.record, item)) : item.about;
  const itemsOf = (w: Write, f: Facts): readonly Item[] => partOf(w).items(read(f), f);
  const kept = (w: Write): RecordHandle => w.act === "ask" ? Request : w.record;
  const standing = (w: Write, item: Item, f: Facts): Rec | undefined => of(f, kept(w)).find((r) => r.id === idFor(w, item)) ?? (onlyIdOf(placeOf(kept(w))) !== null ? of(f, kept(w))[0] : undefined);
  /** The fields a record still lacks that code and the model owe, and the ones a person owes. */
  const lacksOf = (w: Write, item: Item, r: Rec, f: Facts, by: "worker" | "person"): readonly string[] => w.act === "ask" ? [] : Object.entries(w.fields).filter(([p, x]) => {
    const who = settles(x.from), theirs = who === "person" || (who === "clock" && followsYes(w, p));
    if (theirs !== (by === "person") || (by === "worker" && w.later?.includes(top(p)))) return false;
    if (who === "reference" && !mayName(item, x.from).length && !p.endsWith("citations[].ref")) return false;
    if (filled(r.value, p)) return false;
    if (by === "person") return true;
    // Nothing is owed of a value whose every input is not there, or of a part that can't stand until a person has said theirs.
    const none = x.from.every((y) => { const i = s.inputs.find((z) => y.startsWith(`${z.record.id}.`)); return i !== undefined && i.missing.does === "go on" && of(f, i.record).length === 0; });
    const part$ = p.includes(".") ? p.slice(0, p.lastIndexOf(".")) : null;
    return !none && !(part$ !== null && !filled(r.value, part$) && Object.entries(w.fields).some(([q, y]) => q.startsWith(`${part$}.`) && settles(y.from) === "person"));
  }).map(([p]) => p);
  /** The same, with what the activity's own folder says of a record whose fields may be filled before the work is done. */
  const leftOf = (w: Write, item: Item, r: Rec, f: Facts, by: "worker" | "person"): readonly string[] => {
    const left = lacksOf(w, item, r, f, by), own = w.act === "ask" ? undefined : by === "worker" ? partOf(w).written : partOf(w).said;
    return left.length || !own || own(r, item) ? left : [by === "worker" ? "word yet of what this work adds" : "word yet from a person"];
  };
  const due = (w: Write, item: Item, f: Facts): boolean => { const r = standing(w, item, f); return r === undefined || movedUnder(s, item, f, placeOf(kept(w)), r.id, "worker").length > 0 || leftOf(w, item, r, f, "worker").length > 0; };

  const tasks: Record<string, Task> = {}, add = (t: Task): void => { tasks[`${s.activity}.N${Object.keys(tasks).length + 1}`] = t; };
  for (const w of s.writes) {
    const part = partOf(w);
    if (w.act !== "ask" && "status" in w.fields && settles(w.fields["status"]!.from) === "person" && !part.yes) throw new Refused({ rule: "program-definition", message: `${s.activity}: a person settles the status of the ${w.record.id}, and nothing says which one their yes sets` });
    const prompt = promptOf(s, w, part), others = s.inputs.map((i) => i.record).filter((r) => r.id !== w.record.id);
    const brief = (item: Item, f: Facts, fixed?: Fields): Brief => ({ about: idFor(w, item), inputs: shown(s, w, item, f, w.act === "ask" ? undefined : standing(w, item, f)), ...(fixed || (w.act !== "ask" && item.settled) ? { fixed: { ...fixed, ...(w.act === "ask" ? {} : item.settled) } } : {}) });
    const single = onlyIdOf(placeOf(w.record)) !== null, itemAt = (id: string, f: Facts): Item | undefined => itemsOf(w, f).find((x) => single || idFor(w, x) === id);
    if (w.act === "ask") {
      const both = { reads: [], mayRead: [Request, ...s.inputs.map((i) => i.record)], prompt, fills: ["id", "about"] } as const;
      const code = (item: Item, f: Facts, r?: Rec): Fields => ({ id: requestIdFor(w.record, subjectOf(w.record, item)), wants: w.record.id, from: s.activity, basis: r?.value["basis"] ?? item.from.flatMap(([t, rs]) => rs.map((x) => `${t.id}/${x.id}`)), raised: r?.value["raised"] ?? f.today.slice(0, 10), status: r?.value["status"] ?? "requested" });
      add(task.worker.generate({ title: `Ask for the ${w.record.id}`, act: create(Request, "id", { ids: [`${requestIdFor(w.record)}--`] }), ...both, each: (f) => itemsOf(w, f).filter((x) => !standing(w, x, f)).map((x) => brief(x, f, code(x, f))) }));
      add(task.worker.generate({ title: `Ask again for the ${w.record.id}`, act: { ...modifyRaised(Request, ["about"]), ids: [`${requestIdFor(w.record)}--`] }, ...both, each: (f) => itemsOf(w, f).flatMap((x) => { const r = standing(w, x, f); return r && r.value["status"] === "requested" && due(w, x, f) ? [brief(x, f, code(x, f, r))] : []; }) }));
      continue;
    }
    const names = part.named ? { ids: part.named } : {}, record = w.record as TypedHandle<Record<string, unknown>>, mine = [...new Set(Object.entries(w.fields).filter(([p, x]) => !(settles(x.from) === "person" && p === "status") && !w.later?.includes(top(p))).map(([p]) => top(p)))] as [string, ...string[]];
    const checks = {
      refuse: (d: Rec, f: Facts): string | null => { const item = itemAt(d.id, f); return item === undefined ? `${d.id} is not called for` : strays(w, item, d) ?? part.refuse?.(d.value, item) ?? null; },
      finish: (d: Rec, f: Facts): Rec => { const item = itemAt(d.id, f)!; return settled(s, w, part, item, d, f, standing(w, item, f)); },
    };
    const mayMake = w.act === "create" || s.inputs.some((i) => i.record.id === w.record.id && i.missing.does === "go on" && onlyIdOf(placeOf(w.record)) !== null);
    // What the record can't be kept without, and only a person can say.
    const needs = part.first ? [...new Set(fieldsBy(w, "person").map(top))].filter((k) => requiredOf(w.record).includes(k)) : [];
    const make = (t: GenerateTask): Task => part.first ? leaving(t, needs) : t;
    if (mayMake) add(make(task.worker.generate({ title: `Write the ${w.record.id}`, prompt, act: create(record, "id", names), reads: [], mayRead: [w.record, ...others], fills: [...new Set(["id", ...requiredOf(w.record), ...mine])], ...checks, each: (f) => itemsOf(w, f).filter((x) => !standing(w, x, f)).map((x) => brief(x, f, "status" in w.fields ? { status: firstOf(w.record, "status") } : undefined)) })));
    if (mine.length) add(task.worker.generate({ title: w.act === "modify" ? `Fill in the ${w.record.id}` : `Write the ${w.record.id} again`, prompt, act: modify(record, mine, names), reads: [w.record], mayRead: others, fills: ["id", ...mine], ...checks, each: (f) => itemsOf(w, f).flatMap((x) => standing(w, x, f) && due(w, x, f) ? [brief(x, f)] : []) }));
    const theirs = fieldsBy(w, "person"), signed = fieldsBy(w, "clock").filter((p) => followsYes(w, p)), signs = "status" in w.fields && settles(w.fields["status"]!.from) === "person";
    if (theirs.length || part.yes) {
      const fill = [...new Set(theirs.filter((p) => p !== "status" && !isSigner(p)).map(top))];
      const sets = [...new Set([...fill, ...theirs.filter(isSigner).map(top), ...signed.map(top), ...("status" in w.fields || part.yes ? ["status"] : [])])] as [string, ...string[]];
      // The states in which it still waits for them: the first one, and the one that called for the work.
      const waits = new Set<unknown>([firstOf(w.record, "status"), ...(w.act === "modify" ? [s.inputs.find((i) => i.record.id === w.record.id)?.calls?.["status"]] : [])]);
      // What only they can say is asked again when what it rests on has changed.
      const again = (item: Item, r: Rec, f: Facts): boolean => movedUnder(s, item, f, placeOf(w.record), r.id, "person").some((type) => theirs.some((p) => p !== "status" && w.fields[p]!.from.some((x) => x.startsWith(`${type}.`))));
      const question = {
        title: `Ask a person about the ${w.record.id}`, fill,
        asks: { id: `it/${s.activity}/${w.record.id}`, text: part.question ?? `Only you can say this about the ${w.record.id}: ${theirs.map((p) => w.fields[p]!.says).join(". ")}.` },
        confirm: (r: Rec, f: Facts, by: string): Fields => {
          const by$ = theirs.filter(isSigner).reduce<Json>((v, p) => put(v, p, by), r.value as Record<string, Json>), all = signed.reduce<Json>((v, p) => {
            const item = itemAt(r.id, f), to = dayFor(nodeAt(w.record, p), (item && part.days?.[p]?.(f, item)) ?? f.today), k = stepsIn(p).at(-1)!, list = listOf(p);
            if (list === null) return put(v, p, to);
            // In a list the day goes to the lines the person has filled and that have none yet.
            const theirs$ = Object.keys(w.fields).filter((q) => q !== p && listOf(q) === list).map((q) => stepsIn(q).at(-1)!);
            return setIn(v, stepsIn(p), to, (line) => empty(line[k]) && theirs$.every((q) => !empty(line[q])))!;
          }, by$) as Record<string, Json>;
          return { ...Object.fromEntries([...theirs.filter(isSigner), ...signed].map((p) => [top(p), all[top(p)]])), ...part.yes?.(r, f, by) };
        },
      };
      // Their yes makes a record that waits for them before it exists. One that stands is asked about in the task after it.
      if (part.first && mayMake) add(task.person({ ...question, title: `Ask a person for the ${w.record.id}`, act: create(record, "id", names), reads: [], mayRead: others, only: (r, f) => { const item = itemAt(r.id, f); return item !== undefined && standing(w, item, f) === undefined; } }));
      add(task.person({
        ...question, act: modify(record, sets, names), reads: [w.record], mayRead: others,
        only: (r, f) => { const item = itemAt(r.id, f); return item !== undefined && (again(item, r, f) || leftOf(w, item, r, f, "person").length > 0 || (signs && waits.has(r.value["status"]))); },
      }));
    }
    if (w.later) {
      const later = w.later, ready = (r: Rec, item: Item, f: Facts): boolean => !lacksOf(w, item, r, f, "person").length && laterLeft(w, r).length > 0;
      add(task.worker.generate({ title: `Write what followed on the ${w.record.id}`, prompt: { id: `${prompt.id}-later`, text: [part.prompt, PLAIN, "What each field holds:", ...Object.entries(w.fields).filter(([p]) => later.includes(top(p))).map(([p, x]) => `- ${p}: ${x.says}`)].join("\n") }, act: modify(record, later, names), reads: [w.record], mayRead: others, fills: ["id", ...later], refuse: checks.refuse, each: (f) => itemsOf(w, f).flatMap((x) => { const r = standing(w, x, f); return r && ready(r, x, f) ? [brief(x, f)] : []; }) }));
    }
  }

  const begins = (i: InputRule, f: Facts): boolean => { const rs = of(f, i.record); return rs.length === 0 ? i.missing.does === "go on" : i.weak.does === "go on" || rs.some((r) => good(i, r) || movedOn(i, r)); };
  const laterLeft = (w: Write, r: Rec): readonly string[] => Object.keys(w.fields).filter((p) => w.later?.includes(top(p)) && !filled(r.value, p));
  /** What is still missing of one write, and whether the whole record is. */
  const whole = (w: Write, f: Facts): { readonly why: string; readonly absent: boolean } | null => {
    const items = itemsOf(w, f), name = w.act === "ask" ? `request for a ${w.record.id}` : w.record.id;
    const rule = w.act === "modify" ? s.inputs.find((i) => i.record.id === w.record.id) : undefined, there = of(f, w.record);
    if (!items.length && rule && rule.weak.does !== "go on" && there.length && !there.some((r) => rule.enough.fields.every((p) => filled(r.value, p)))) return { why: `${w.record.id}: ${rule.weak.says}`, absent: false };
    if (!items.length) return w.onlyIf === undefined && partOf(w).none === undefined ? { why: `nothing calls for a ${name} yet`, absent: true } : null;
    for (const item of items) {
      const r = standing(w, item, f);
      if (!r) return { why: `there is no ${name} ${idFor(w, item)}`, absent: true };
      const left = [...leftOf(w, item, r, f, "worker"), ...leftOf(w, item, r, f, "person"), ...laterLeft(w, r)];
      if (left.length) return { why: `${r.id} has no ${left.join(" and no ")}`, absent: false };
    }
    return null;
  };
  const reads = [...new Set([...s.inputs.map((i) => placeOf(i.record)), ...s.writes.map((w) => placeOf(kept(w)))])];
  return activity({
    title: how.title,
    entry: {
      says: s.inputs.filter((i) => i.missing.does !== "go on" || i.weak.does !== "go on").map((i) => `${i.record.id}: ${i.enough.says}`).join("; ") || "nothing has to be there first",
      reads: s.inputs.map((i) => placeOf(i.record)),
      lacks: (f) => s.inputs.filter((i) => !begins(i, f)).map((i) => `${i.record.id}: ${of(f, i.record).length ? i.weak.says : i.missing.says}`).join("; "),
      holds: (f) => s.inputs.every((i) => begins(i, f)),
    },
    exit: { says: s.done, reads, check: (f) => {
      const left = s.writes.flatMap((w) => { const why = whole(w, f); return why === null ? [] : [{ w, ...why }]; }), short = left.find((x) => x.w.onlyIf === undefined || !x.absent);
      if (!left.length && s.writes.every((w) => !itemsOf(w, f).length)) return { ok: true, why: s.writes.map((w) => partOf(w).none).find((x) => x !== undefined) ?? "nothing calls for this today", lowers: "nothing called for this, so nothing was written" };
      // What is owed only sometimes does not hold the rest up, and the run says that it is still to come.
      return short ? { ok: false, why: short.why } : { ok: true, why: s.done, ...(left.length ? { lowers: left.map((x) => x.why).join("; ") } : {}) };
    } },
    tasks,
  });
};
