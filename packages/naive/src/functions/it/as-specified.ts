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
// Not built: a record that rests on an older version of an input is not written again, because the runner does not yet show
// a program which of its records those are. `behind` is the one place that will read it.
import { Refused } from "../../core/effect/errors.ts";
import { valuesAt } from "../../core/field-path.ts";
import { create, modify, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { activity, type Activity, type Brief, type Facts, type Rec, type Task, task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import type { Json } from "../../records/validate.ts";
import { filled } from "./accept-writing.ts";
import { isJson, leavesOf, type Node, pointsAt, put, stepsIn, without, wrongWith } from "./samples.ts";
import { firstOf, nodeAt, requiredOf } from "./schema-at.ts";
import { A_PERSON, type InputRule, THE_CLOCK, THE_RUN, type Write, type Writing } from "./writing.ts";

type Fields = Readonly<Record<string, unknown>>;

/** One record the work calls for: its id, or for a request what it is about, and the input records it rests on. */
export type Item = { readonly about: string; readonly from: readonly (readonly [RecordHandle, readonly Rec[]])[]; readonly settled?: Fields };
/** The input records that are good enough to work from, by type. */
export type Read = (_: RecordHandle) => readonly Rec[];

/** What an activity's own folder says about one of the records it writes. */
export type Part = {
  /** What the model is asked to do, in a few sentences. What each field holds is taken from the specification. */
  readonly prompt: string;
  /** The records the work calls for today, each with the inputs it rests on. Code works this out and never a model. */
  readonly items: (_read: Read, _f: Facts) => readonly Item[];
  /** What is wrong with a draft that neither its schema nor its references can say, or null. */
  readonly refuse?: (_draft: Fields, _item: Item) => string | null;
  /** The question a person is asked for what only they can say. */
  readonly question?: string;
  /** The fields their yes sets besides what they fill in, such as the state a decision reaches. */
  readonly yes?: (_r: Rec, _f: Facts, _by: string) => Fields;
};
export type How = { readonly title: string; readonly parts: Readonly<Record<string, Part>> };

const of = (f: Facts, r: RecordHandle): readonly Rec[] => f.records.get(placeOf(r)) ?? [];
const top = (path: string): string => stepsIn(path)[0]!;

/** Whether a record says what calls for the activity. */
const called = (i: InputRule, r: Rec): boolean => Object.entries(i.calls ?? {}).every(([p, v]) => valuesAt(r.value, p).includes(v));
/** Whether it does, and holds every field the work needs. */
const good = (i: InputRule, r: Rec): boolean => i.enough.fields.every((p) => filled(r.value, p)) && called(i, r);

/** The id of the request for a record another function writes: what is wanted, and what it is about (never who asks). */
export const requestId = (wants: RecordHandle, about: string): string => `wants-${wants.id}-${about}`;

/** The records that rest on an older version of an input that opens the work again. Not built: the runner does not show it, so there are none. */
const behind = (_: { readonly f: Facts; readonly place: string; readonly id: string; readonly opens: ReadonlySet<string> }): boolean => false;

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
/** What is wrong with the references of a draft, or null: each names a record the work was shown. */
const strays = (w: Write, item: Item, draft: Rec): string | null => {
  for (const [at, given] of leavesOf(draft.value)) {
    const rule = ruleAt(w, at), to = pointsAt(w.record.id, at);
    if (rule === null || typeof given !== "string") continue;
    const by = settles(rule[1]);
    if (by !== "reference" && by !== "model") continue;
    const own = by === "reference" ? mayName(item, rule[1]) : to === undefined ? [] : mayName(item, [to === "people" ? "people.people[].id" : `${to}.id`]);
    const may = own.length === 0 && by === "reference" && at.endsWith("citations[].ref") ? shownIds(item) : own;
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

/** What code settles in a draft that passed: the day, what has nothing to name, a first state, and that nobody has said the person's part yet. */
const settled = (s: Writing, w: Write, item: Item, d: Rec, f: Facts, was: Rec | undefined): Rec => {
  let v = d.value as Record<string, Json>;
  // Beside the fields it writes, what stood in a record stays.
  if (was) for (const k of new Set(Object.keys(w.fields).map(top))) {
    const stood = was.value[k] as Json | undefined;
    if (stood !== undefined && v[k] !== undefined) v = { ...v, [k]: over(w, stood, v[k], k) };
  }
  for (const p of fieldsBy(w, "clock")) v = isSignedOn(p) ? cut(w, v, p) : put(v, p, dayFor(nodeAt(w.record, p), f.today)) as Record<string, Json>;
  for (const p of fieldsBy(w, "reference")) if (!mayName(item, w.fields[p]!.from).length && !p.endsWith("citations[].ref")) v = cut(w, v, p);
  // A record of a type the work reads and does not have can't be named either.
  for (const [at] of leavesOf(v)) { const to = pointsAt(w.record.id, at), rule = ruleAt(w, at); if (to !== undefined && rule && settles(rule[1]) === "model" && s.inputs.some((i) => i.record.id === to) && !item.from.some(([r, rs]) => r.id === to && rs.length)) v = cut(w, v, rule[0]); }
  for (const p of w.later ?? []) v = without(v, [p]) as Record<string, Json>;
  for (const p of fieldsBy(w, "person")) if (p !== "status") {
    const stood = was?.value[top(p)] as Json | undefined;
    v = cut(w, v, p);
    if (stood !== undefined) for (const [at, x] of leavesOf(stood, top(p))) if (at === p || at.startsWith(`${p}.`) || at.startsWith(`${p}[]`)) v = put(v, at, x) as Record<string, Json>;
  }
  if ("status" in w.fields && (was ? settles(w.fields["status"]!.from) === "person" : true)) v = { ...v, status: (was?.value["status"] ?? firstOf(w.record, "status")) as Json };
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
  /** The records to work from: those that call for the work, and those this activity has moved on itself, which are whole by then. */
  const read = (f: Facts): Read => (r) => {
    const i = s.inputs.find((x) => x.record.id === r.id), w = changes.get(r.id);
    if (!i) return [];
    const enough = (x: Rec): boolean => i.weak.does === "go on" || i.enough.fields.every((p) => filled(x.value, p));
    return of(f, r).filter((x) => (enough(x) && called(i, x)) || (w !== undefined && Object.keys(w.fields).every((p) => filled(x.value, p))));
  };
  const partOf = (w: Write): Part => {
    const part = how.parts[w.record.id];
    if (!part) throw new Refused({ rule: "program-definition", message: `${s.activity} is to write a ${w.record.id}, and its folder does not say how` });
    return part;
  };
  const idFor = (w: Write, item: Item): string => w.act === "ask" ? requestId(w.record, item.about) : item.about;
  const itemsOf = (w: Write, f: Facts): readonly Item[] => partOf(w).items(read(f), f);
  const kept = (w: Write): RecordHandle => w.act === "ask" ? Request : w.record;
  const standing = (w: Write, item: Item, f: Facts): Rec | undefined => of(f, kept(w)).find((r) => r.id === idFor(w, item)) ?? (onlyIdOf(placeOf(kept(w))) !== null ? of(f, kept(w))[0] : undefined);
  const opens = new Set(s.inputs.flatMap((i) => i.changed.does === "open again" || i.takenBack.does === "open again" ? [i.record.id] : []));
  /** The fields a record still lacks that code and the model owe, and the ones a person owes. */
  const lacksOf = (w: Write, item: Item, r: Rec, by: "worker" | "person"): readonly string[] => w.act === "ask" ? [] : Object.entries(w.fields).filter(([p, x]) => {
    const who = settles(x.from), theirs = who === "person" || (who === "clock" && isSignedOn(p));
    if (theirs !== (by === "person") || (by === "worker" && w.later?.includes(top(p)))) return false;
    if (who === "reference" && !mayName(item, x.from).length && !p.endsWith("citations[].ref")) return false;
    return !filled(r.value, p);
  }).map(([p]) => p);
  const due = (w: Write, item: Item, f: Facts): boolean => { const r = standing(w, item, f); return r === undefined || behind({ f, place: placeOf(kept(w)), id: r.id, opens }) || lacksOf(w, item, r, "worker").length > 0; };

  const tasks: Record<string, Task> = {}, add = (t: Task): void => { tasks[`${s.activity}.N${Object.keys(tasks).length + 1}`] = t; };
  for (const w of s.writes) {
    const part = partOf(w);
    if (w.act !== "ask" && "status" in w.fields && settles(w.fields["status"]!.from) === "person" && !part.yes) throw new Refused({ rule: "program-definition", message: `${s.activity}: a person settles the status of the ${w.record.id}, and nothing says which one their yes sets` });
    const prompt = promptOf(s, w, part), others = s.inputs.map((i) => i.record).filter((r) => r.id !== w.record.id);
    const brief = (item: Item, f: Facts, fixed?: Fields): Brief => ({ about: idFor(w, item), inputs: shown(s, w, item, f, w.act === "ask" ? undefined : standing(w, item, f)), ...(fixed ? { fixed } : {}) });
    const single = onlyIdOf(placeOf(w.record)) !== null, itemAt = (id: string, f: Facts): Item | undefined => itemsOf(w, f).find((x) => single || idFor(w, x) === id);
    if (w.act === "ask") {
      const both = { reads: [], mayRead: [Request, ...s.inputs.map((i) => i.record)], prompt, fills: ["id", "about"] } as const;
      const code = (item: Item, f: Facts, r?: Rec): Fields => ({ id: idFor(w, item), wants: w.record.id, from: s.activity, basis: r?.value["basis"] ?? item.from.flatMap(([t, rs]) => rs.map((x) => `${t.id}/${x.id}`)), raised: r?.value["raised"] ?? f.today.slice(0, 10), status: r?.value["status"] ?? "requested" });
      add(task.worker.generate({ title: `Ask for the ${w.record.id}`, act: create(Request), ...both, each: (f) => itemsOf(w, f).filter((x) => !standing(w, x, f)).map((x) => brief(x, f, code(x, f))) }));
      add(task.worker.generate({ title: `Ask again for the ${w.record.id}`, act: modify(Request, ["about"]), ...both, each: (f) => itemsOf(w, f).flatMap((x) => { const r = standing(w, x, f); return r && r.value["status"] === "requested" && due(w, x, f) ? [brief(x, f, code(x, f, r))] : []; }) }));
      continue;
    }
    const record = w.record as TypedHandle<Record<string, unknown>>, mine = [...new Set(Object.entries(w.fields).filter(([p, x]) => !(settles(x.from) === "person" && p === "status") && !w.later?.includes(top(p))).map(([p]) => top(p)))] as [string, ...string[]];
    const checks = {
      refuse: (d: Rec, f: Facts): string | null => { const item = itemAt(d.id, f); return item === undefined ? `${d.id} is not called for` : strays(w, item, d) ?? part.refuse?.(d.value, item) ?? null; },
      finish: (d: Rec, f: Facts): Rec => { const item = itemAt(d.id, f)!; return settled(s, w, item, d, f, standing(w, item, f)); },
    };
    const mayMake = w.act === "create" || s.inputs.some((i) => i.record.id === w.record.id && i.missing.does === "go on" && onlyIdOf(placeOf(w.record)) !== null);
    if (mayMake) add(task.worker.generate({ title: `Write the ${w.record.id}`, prompt, act: create(record), reads: [], mayRead: [w.record, ...others], fills: [...new Set(["id", ...requiredOf(w.record), ...mine])], ...checks, each: (f) => itemsOf(w, f).filter((x) => !standing(w, x, f)).map((x) => brief(x, f, "status" in w.fields ? { status: firstOf(w.record, "status") } : undefined)) }));
    if (mine.length) add(task.worker.generate({ title: w.act === "modify" ? `Fill in the ${w.record.id}` : `Write the ${w.record.id} again`, prompt, act: modify(record, mine), reads: [w.record], mayRead: others, fills: ["id", ...mine], ...checks, each: (f) => itemsOf(w, f).flatMap((x) => standing(w, x, f) && due(w, x, f) ? [brief(x, f)] : []) }));
    const theirs = fieldsBy(w, "person"), signed = Object.keys(w.fields).filter(isSignedOn), signs = "status" in w.fields && settles(w.fields["status"]!.from) === "person";
    if (theirs.length || part.yes) {
      const fill = [...new Set(theirs.filter((p) => p !== "status" && !isSigner(p)).map(top))];
      const sets = [...new Set([...fill, ...theirs.filter(isSigner).map(top), ...signed.map(top), ...("status" in w.fields || part.yes ? ["status"] : [])])] as [string, ...string[]];
      add(task.person({
        title: `Ask a person about the ${w.record.id}`, act: modify(record, sets), reads: [w.record], mayRead: others, fill,
        asks: { id: `it/${s.activity}/${w.record.id}`, text: part.question ?? `Only you can say this about the ${w.record.id}: ${theirs.map((p) => w.fields[p]!.says).join(". ")}.` },
        confirm: (r, f, by) => {
          const by$ = theirs.filter(isSigner).reduce<Json>((v, p) => put(v, p, by), r.value as Record<string, Json>), all = signed.reduce<Json>((v, p) => put(v, p, dayFor(nodeAt(w.record, p), f.today)), by$) as Record<string, Json>;
          return { ...Object.fromEntries([...theirs.filter(isSigner), ...signed].map((p) => [top(p), all[top(p)]])), ...part.yes?.(r, f, by) };
        },
        only: (r, f) => { const item = itemAt(r.id, f); return item !== undefined && (lacksOf(w, item, r, "person").length > 0 || (signs && r.value["status"] === firstOf(w.record, "status"))); },
      }));
    }
    if (w.later) {
      const later = w.later, ready = (r: Rec, item: Item): boolean => !lacksOf(w, item, r, "person").length && later.some((k) => !filled(r.value, k));
      add(task.worker.generate({ title: `Write what followed on the ${w.record.id}`, prompt: { id: `${prompt.id}-later`, text: [part.prompt, PLAIN, "What each field holds:", ...Object.entries(w.fields).filter(([p]) => later.includes(top(p))).map(([p, x]) => `- ${p}: ${x.says}`)].join("\n") }, act: modify(record, later), reads: [w.record], mayRead: others, fills: ["id", ...later], refuse: checks.refuse, each: (f) => itemsOf(w, f).flatMap((x) => { const r = standing(w, x, f); return r && ready(r, x) ? [brief(x, f)] : []; }) }));
    }
  }

  const begins = (i: InputRule, f: Facts): boolean => { const rs = of(f, i.record); return rs.length === 0 ? i.missing.does === "go on" : i.weak.does === "go on" || rs.some((r) => good(i, r)); };
  /** What is still missing of one write, and whether the whole record is. */
  const whole = (w: Write, f: Facts): { readonly why: string; readonly absent: boolean } | null => {
    const items = itemsOf(w, f), name = w.act === "ask" ? `request for a ${w.record.id}` : w.record.id;
    const rule = w.act === "modify" ? s.inputs.find((i) => i.record.id === w.record.id) : undefined, there = of(f, w.record);
    if (!items.length && rule && rule.weak.does !== "go on" && there.length && !there.some((r) => rule.enough.fields.every((p) => filled(r.value, p)))) return { why: `${w.record.id}: ${rule.weak.says}`, absent: false };
    if (!items.length) return w.onlyIf === undefined ? { why: `nothing calls for a ${name} yet`, absent: true } : null;
    for (const item of items) {
      const r = standing(w, item, f);
      if (!r) return { why: `there is no ${name} ${idFor(w, item)}`, absent: true };
      const left = [...lacksOf(w, item, r, "worker"), ...lacksOf(w, item, r, "person"), ...(w.later ?? []).filter((k) => !filled(r.value, k))];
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
      // What is owed only sometimes does not hold the rest up, and the run says that it is still to come.
      return short ? { ok: false, why: short.why } : { ok: true, why: s.done, ...(left.length ? { lowers: left.map((x) => x.why).join("; ") } : {}) };
    } },
    tasks,
  });
};
