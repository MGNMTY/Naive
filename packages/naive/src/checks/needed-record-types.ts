// A record type a function's register still needs, held against the data model, the schemas and the register.
//
// A function's document control register (functions/<name>/document-contents.json) names, for each content no record
// holds, the record type that would hold it. A few contents name none, because no existing type can hold them.
// A specification of the types those contents need says, per type, its class, the activity that writes it, the
// fields its schema must define, the shape of each field, which fields a record must carry, the record type a
// reference points at, the register contents those fields hold, and records that are right and wrong. The eight rules
// here say what of that is not true yet. They are pure: a test hands them the data model's types and references, a
// way to ask a schema for a field path, the built schema, a way to hold a record against it and the register's rows,
// so each rule can be broken on a copy.
//
// It has no command of its own. Each specification is a module of data (needed-record-types-<function>.ts).
// needed-record-types-spec-test.ts holds each specification to itself with specProblems and targetProblems, and is
// green before anything is built. Each function's acceptance test (needed-record-types-<function>-test.ts) runs the
// eight rules on the repository as it stands, and fails until the type is built. needed-record-types-test.ts breaks
// each rule.
//
// Rules 1 to 4 ask that a thing is there by name. Rules 5 to 8 ask what it is: a schema whose fields are all there
// by name and take anything passes rule 2 and fails rules 5, 6 and 8.
//
// What it does not prove: that a field means what the register's content asks, or that a stored reference names a
// record that exists. check-document-contents.ts proves the register tells the truth. A schema cannot tell an id of
// one record type from an id of another, so rule 7 reads the data model's references and no wrong record tests it.

import { Validator, type Json, type Schema } from "../records/validate.ts";
import type { Row } from "./check-document-contents.ts";

/** The classes a stored record type may have. A computed figure has no type, so `derived` is not one of them. */
export type StoredClass = "master" | "transactional" | "reference";

/** One content of one activity's document, and the fields of the needed type that will hold it. */
export type Held = {
  readonly activity: string;
  /** The content, word for word as the register's row states it. */
  readonly item: string;
  /** The field paths inside the needed type that hold it. */
  readonly fields: readonly string[];
};

/**
 * What one field takes. A list names what each item is, and a group names its own fields, so a field path such as
 * `criteria[].weight` is a walk through this and never a second spelling of it.
 */
export type Shape =
  /** Words: a string that is not empty. */
  | { readonly is: "text" }
  /** A calendar day, as 2026-12-26. */
  | { readonly is: "day" }
  /** A day and a time. */
  | { readonly is: "moment" }
  | { readonly is: "number"; readonly min?: number; readonly max?: number }
  /** A whole number. */
  | { readonly is: "whole"; readonly min?: number; readonly max?: number }
  /** Yes or no. */
  | { readonly is: "flag" }
  /** One word of a closed list. */
  | { readonly is: "one"; readonly of: readonly string[] }
  /** The id of an item inside its own record, in the form every id has. */
  | { readonly is: "id" }
  /** The id of another record, with the record type it points at. */
  | { readonly is: "ref"; readonly to: string }
  /** An ISO 4217 currency code. */
  | { readonly is: "currency" }
  | { readonly is: "list"; readonly of: Shape; readonly min?: number }
  | { readonly is: "group"; readonly fields: Fields }
  /** A field another specification shapes. It is asked for here by name only, and only in a specification that says where the rest is. */
  | { readonly is: "theirs" };

/** One field: what it takes, and whether a record must carry it. */
export type Field = { readonly shape: Shape; readonly required: boolean };
export type Fields = Readonly<Record<string, Field>>;

export const text: Shape = { is: "text" };
export const day: Shape = { is: "day" };
export const moment: Shape = { is: "moment" };
export const flag: Shape = { is: "flag" };
export const id: Shape = { is: "id" };
export const currency: Shape = { is: "currency" };
export const theirs: Shape = { is: "theirs" };
const bounds = (min?: number, max?: number) => ({ ...(min === undefined ? {} : { min }), ...(max === undefined ? {} : { max }) });
export const number = (min?: number, max?: number): Shape => ({ is: "number", ...bounds(min, max) });
export const whole = (min?: number, max?: number): Shape => ({ is: "whole", ...bounds(min, max) });
export const one = (...of: readonly string[]): Shape => ({ is: "one", of });
export const ref = (to: string): Shape => ({ is: "ref", to });
export const list = (of: Shape, min = 0): Shape => ({ is: "list", of, ...(min > 0 ? { min } : {}) });
export const group = (fields: Fields): Shape => ({ is: "group", fields });
/** A field a record must carry. */
export const must = (shape: Shape): Field => ({ shape, required: true });
/** A field a record may leave out. */
export const may = (shape: Shape): Field => ({ shape, required: false });

/** One record of a type, as JSON. */
export type Example = Readonly<Record<string, unknown>>;
/** A record the type must refuse, and what is wrong with it. */
export type Wrong = { readonly what: string; readonly record: Example };

/** One record type the register needs and the data model lacks. */
export type Needed = {
  readonly id: string;
  /** The function that owns it, a departments.json id, or null when several functions write it and the business owns it. */
  readonly function: string | null;
  readonly data: StoredClass;
  /** The activity of the owning function that writes it, by APQC hierarchy id. */
  readonly writer: string;
  /** The fields its schema must define, each with its shape and whether a record must carry it. */
  readonly fields: Fields;
  /** Figures worked out on read. Its schema must not define them, because a computation is stored nowhere. */
  readonly computed: readonly string[];
  readonly holds: readonly Held[];
  /** Records the built type must take. Together they fill every field, so every field can be got wrong in turn. */
  readonly right: readonly Example[];
  /** Records the built type must refuse, beside the ones wrongsOf works out from the right ones. */
  readonly wrong: readonly Wrong[];
  /**
   * Where the rest of the type is specified, when this asks only some fields of a type another specification owns.
   * A fact has one specification, so such a part says nothing of the other fields a record must carry and gives no
   * whole records: rules 6 and 8 ask less of it, and the owner's own specification asks the rest.
   */
  readonly elsewhere?: string;
};

/** A record type as the data model states it. */
export type TypeEntry = { readonly id: string; readonly function?: string | null | undefined; readonly data?: string | undefined };

/** Whether a record type's schema defines a field path. */
export type Defines = (type: string, path: string) => boolean;

/** A record type's built schema, or null when it has none. */
export type SchemaOf = (type: string) => unknown;

/** One reference of a record type as the data model states it: the field that holds the id, and the type it names. */
export type Ref = { readonly field: string; readonly to: string };

/** The references the data model states for a record type, or null when it has no such type. */
export type RefsOf = (type: string) => readonly Ref[] | null;

/** What a record type's built schema refuses in a record, one line a failure. Empty when it takes it, null when the type has no schema. */
export type Refusals = (type: string, record: Example) => readonly string[] | null;

const isObject = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);
const show = (v: unknown): string => (v === undefined ? "not stated" : JSON.stringify(v));
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a: unknown, b: readonly unknown[]): boolean => Array.isArray(a) && a.length === b.length && b.every((x) => a.some((y) => same(x, y)));

/** The form every id has, in a record's own id and in a reference to it. */
const ID = "^[a-z0-9-]+$";
/** The fields the catalog gives every record before its own (records/record-catalog.ts), which no specification repeats. */
const COMMON: Readonly<Record<string, Json>> = { venture: { type: "string" }, id: { type: "string", pattern: ID }, updated: { type: "string", format: "date" } };
const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** The fields below a field: a group's own, or those of each item of a list of groups. Null for a field that holds a value. */
const inside = (s: Shape): { readonly fields: Fields; readonly step: string } | null =>
  s.is === "group" ? { fields: s.fields, step: "." } : s.is === "list" && s.of.is === "group" ? { fields: s.of.fields, step: "[]." } : null;

type Place = { readonly path: string; readonly field: Field; readonly holdsValue: boolean };
const placesIn = (fields: Fields, under = ""): readonly Place[] =>
  Object.entries(fields).flatMap(([name, field]) => {
    const path = `${under}${name}`, below = inside(field.shape);
    return below ? [{ path, field, holdsValue: false }, ...placesIn(below.fields, `${path}${below.step}`)] : [{ path, field, holdsValue: true }];
  });

/** The field paths that hold a value, as the register writes them: `criteria[].weight`. */
export const pathsOf = (fields: Fields): string[] => placesIn(fields).filter((p) => p.holdsValue).map((p) => p.path);
/** Every field path, the groups and lists of groups among them: `criteria` beside `criteria[].weight`. */
export const placesOf = (fields: Fields): string[] => placesIn(fields).map((p) => p.path);
/** Every reference among the fields. A list of references is named by the list. */
export const refsOf = (fields: Fields): Ref[] =>
  placesIn(fields).flatMap((p) => {
    const s = p.field.shape.is === "list" ? p.field.shape.of : p.field.shape;
    return s.is === "ref" ? [{ field: p.path, to: s.to }] : [];
  });

const limits = (s: { readonly min?: number; readonly max?: number }): Record<string, Json> =>
  ({ ...(s.min === undefined ? {} : { minimum: s.min }), ...(s.max === undefined ? {} : { maximum: s.max }) });
const groupOf = (fields: Fields, first: readonly string[] = [], common: Readonly<Record<string, Json>> = {}): Record<string, Json> => ({
  type: "object",
  required: [...first, ...Object.entries(fields).filter(([, f]) => f.required).map(([name]) => name)],
  additionalProperties: false,
  properties: { ...common, ...Object.fromEntries(Object.entries(fields).map(([name, f]) => [name, fragmentOf(f.shape)])) },
});

/** A shape as the JSON Schema the catalog would carry for it, in the keywords the repository's schemas use. */
export const fragmentOf = (s: Shape): Record<string, Json> => {
  switch (s.is) {
    case "text": return { type: "string", minLength: 1 };
    case "day": return { type: "string", format: "date" };
    case "moment": return { type: "string", format: "date-time" };
    case "number": return { type: "number", ...limits(s) };
    case "whole": return { type: "integer", ...limits(s) };
    case "flag": return { type: "boolean" };
    case "one": return { enum: [...s.of] };
    case "id": case "ref": return { type: "string", pattern: ID };
    case "currency": return { type: "string", pattern: "^[A-Z]{3}$" };
    case "list": return { type: "array", items: fragmentOf(s.of), ...(s.min === undefined ? {} : { minItems: s.min }) };
    case "group": return groupOf(s.fields);
    case "theirs": return {};
  }
};

/** The least schema that is the specification: closed, with the catalog's common fields, and nothing said in words. */
export const schemaFor = (n: Needed): Schema => groupOf(n.fields, ["id"], COMMON);

/** What a schema refuses in a record, one line a failure. `others` are the schemas it may point at by name. */
export const refusalsOf = (schema: unknown, record: Example, others: ReadonlyMap<string, Schema> = new Map()): string[] =>
  new Validator(new Map<string, Schema>([...others, ["(this)", schema as Schema]]))
    .validate(JSON.parse(JSON.stringify(record)) as Json, schema as Schema, "(this)").map((f) => `${f.path}: ${f.message}`);

/** A step to a place in a record: a field's name, or an item's number in a list. */
export type Key = string | number;
const put = (at: unknown, keys: readonly Key[], value: unknown, leaveOut = false): unknown => {
  const [key, ...rest] = keys;
  if (key === undefined) return value;
  if (Array.isArray(at)) return at.map((x: unknown, i) => (i === key ? put(x, rest, value, leaveOut) : x));
  if (!isObject(at)) return at;
  if (rest.length === 0 && leaveOut) return Object.fromEntries(Object.entries(at).filter(([k]) => k !== key));
  return { ...at, [key]: put(at[key], rest, value, leaveOut) };
};

/** A copy of a right record with one place given another value: how a wrong record is written, one fault a record. */
export const changed = (record: Example, keys: readonly Key[], value: unknown): Example => put(record, keys, value) as Example;
/** A copy of a right record with one place left out. */
export const without = (record: Example, keys: readonly Key[]): Example => put(record, keys, undefined, true) as Example;

/** Values a shape must refuse: another type, a word outside the list, a day no calendar has, a number past a bound. */
const offOf = (s: Shape): readonly unknown[] => {
  const past = (b: { readonly min?: number; readonly max?: number }) => [...(b.min === undefined ? [] : [b.min - 1]), ...(b.max === undefined ? [] : [b.max + 1])];
  switch (s.is) {
    case "text": return [7, ""];
    case "day": return [7, "2026-02-30"];
    case "moment": return [7];
    case "number": return ["seven", ...past(s)];
    case "whole": return ["seven", (s.min ?? 0) + 0.5, ...past(s)];
    case "flag": return ["yes"];
    case "one": return ["no-such-word", 7];
    case "id": case "ref": return [7, "Not An Id"];
    case "currency": return [7, "usd"];
    case "list": return ["not a list", ...(s.min ? [[]] : [])];
    case "group": return ["not a group"];
    case "theirs": return [];
  }
};

const wrongsIn = (record: Example, fields: Fields, value: unknown, keys: readonly Key[], under: string): Wrong[] => {
  if (!isObject(value)) return [];
  const made = (what: string, at: readonly Key[], v: unknown, leaveOut = false): Wrong => ({ what, record: put(record, at, v, leaveOut) as Example });
  const out: Wrong[] = [made(`${under ? under.replace(/\.$/, "") : "the record"} given a field nobody specified`, [...keys, "no_such_field"], 1)];
  for (const [name, field] of Object.entries(fields)) {
    const path = `${under}${name}`, at = [...keys, name], v = value[name], s = field.shape;
    if (v === undefined) continue;
    if (field.required) out.push(made(`${path} left out`, at, undefined, true));
    for (const off of offOf(s)) out.push(made(`${path} given as ${JSON.stringify(off)}`, at, off));
    if (s.is === "group") out.push(...wrongsIn(record, s.fields, v, at, `${path}.`));
    if (s.is !== "list" || !Array.isArray(v) || v.length === 0) continue;
    if (s.of.is === "group") out.push(...wrongsIn(record, s.of.fields, v[0], [...at, 0], `${path}[].`));
    else for (const off of offOf(s.of)) out.push(made(`${path}[] given as ${JSON.stringify(off)}`, [...at, 0], off));
  }
  return out;
};

/**
 * Every record the type must refuse that can be worked out from its right ones: each field a record must carry left
 * out, each field given a value its shape refuses, and each group given a field nobody specified. One fault a record.
 */
export const wrongsOf = (n: Needed): Wrong[] => {
  const seen = new Set<string>();
  return n.right.flatMap((r) => wrongsIn(r, n.fields, r, [], "")).filter((w) => !seen.has(w.what) && seen.add(w.what));
};

const fills = (at: unknown, steps: readonly string[]): boolean => {
  const [step, ...rest] = steps;
  if (step === undefined) return at !== undefined;
  if (step === "[]") return Array.isArray(at) && at.some((x) => fills(x, rest));
  return isObject(at) && fills(at[step], rest);
};
/** Whether a record gives a value at a field path. */
const filledAt = (record: Example, path: string): boolean => fills(record, path.replaceAll("[]", ".[]").split("."));

const shapeFaults = (at: string, s: Shape, whole: boolean): string[] => {
  switch (s.is) {
    case "one": return s.of.length ? [] : [`${at} is one of no words`];
    case "number": case "whole": return s.min !== undefined && s.max !== undefined && s.min > s.max ? [`${at} has a least value above its greatest`] : [];
    case "list": return s.of.is === "list" ? [`${at} is a list of lists, which no field path names`] : shapeFaults(`${at}[]`, s.of, whole);
    case "group": return Object.entries(s.fields).flatMap(([name, f]) => [...(NAME.test(name) ? [] : [`${at}.${name} is no field name`]), ...shapeFaults(`${at}.${name}`, f.shape, whole)]);
    case "theirs": return whole ? [`${at} has no shape of its own, and nothing says where its shape is specified`] : [];
    default: return [];
  }
};

/**
 * What is wrong with the specification itself, before anything is built: a held content rests on fields the type is
 * specified to have, every shape can be written as a schema, the right records are right and fill every field, and
 * every wrong record is refused, all by the specification's own schema.
 */
export const specProblems = (n: Needed): string[] => {
  const out: string[] = [];
  const places = new Set(placesOf(n.fields));
  for (const c of n.computed) if (places.has(c)) out.push(`${n.id}: ${c} is both a field and a computed figure`);
  if (n.holds.length === 0) out.push(`${n.id}: it holds no content of the register, so the register does not need it`);
  for (const h of n.holds) {
    if (h.fields.length === 0) out.push(`${n.id}: ${h.activity} "${h.item}" names no field`);
    for (const f of h.fields) if (!places.has(f)) out.push(`${n.id}: ${h.activity} "${h.item}" rests on ${f}, which is not one of its fields`);
  }
  for (const name of Object.keys(n.fields)) if (name in COMMON) out.push(`${n.id}: ${name} is a field every record has, so it is not specified again`);
  out.push(...shapeFaults(n.id, group(n.fields), n.elsewhere === undefined).map((f) => `${n.id}: ${f.replace(`${n.id}.`, "")}`));
  if (n.elsewhere !== undefined) {
    if (n.right.length || n.wrong.length) out.push(`${n.id}: it gives whole records, and the rest of it is specified elsewhere (${n.elsewhere})`);
    return out;
  }
  if (out.length) return out;
  const schema = schemaFor(n);
  if (n.right.length === 0) out.push(`${n.id}: it has no right record, so nothing shows what it takes`);
  n.right.forEach((r, i) => out.push(...refusalsOf(schema, r).map((f) => `${n.id}: right record ${i + 1} is refused by its own specification at ${f}`)));
  for (const p of places) if (!n.right.some((r) => filledAt(r, p))) out.push(`${n.id}: no right record fills ${p}, so nothing shows it refusing a wrong value`);
  for (const w of [...n.wrong, ...wrongsOf(n)]) if (refusalsOf(schema, w.record).length === 0) out.push(`${n.id}: its own specification takes a wrong record: ${w.what}`);
  return out;
};

/** What is wrong with where the specification's references point: each names a record type that exists or is to come. */
export const targetProblems = (n: Needed, known: ReadonlySet<string>): string[] =>
  refsOf(n.fields).filter((r) => !known.has(r.to)).map((r) => `${n.id}: ${r.field} points at ${r.to}, which is no record type`);

/** Rule 1: the data model has the type, owned by its function, with its class. */
export const modelProblems = (n: Needed, types: readonly TypeEntry[]): string[] => {
  const entry = types.find((t) => t.id === n.id);
  if (!entry) return [`${n.id}: the data model has no record type of that name`];
  const out: string[] = [];
  if ((entry.function ?? null) !== n.function) out.push(`${n.id}: owned by ${entry.function ?? "no function"}, not by ${n.function ?? "the business"}`);
  if (entry.data !== n.data) out.push(`${n.id}: its class is ${entry.data ?? "not stated"}, not ${n.data}`);
  return out;
};

/** Rule 2: its schema defines every field, and stores no computed figure. */
export const schemaProblems = (n: Needed, defines: Defines): string[] => [
  ...pathsOf(n.fields).filter((f) => !defines(n.id, f)).map((f) => `${n.id}: its schema does not define ${f}`),
  ...n.computed.filter((f) => defines(n.id, f)).map((f) => `${n.id}: its schema stores ${f}, which is worked out on read`),
];

/** Rule 3: the activity that writes it says so, and the type it names exists. An owed name writes nothing. */
export const writerProblems = (n: Needed, rows: readonly Row[], types: readonly TypeEntry[]): string[] => {
  const row = rows.find((r) => r.activity === n.writer);
  if (!row) return [`${n.id}: its writer ${n.writer} has no row in the register`];
  if (!row.writes.includes(n.id)) return [`${n.id}: ${n.writer} ${row.name} writes ${row.writes.length ? row.writes.join(", ") : "nothing"}, not ${n.id}`];
  if (!types.some((t) => t.id === n.id)) return [`${n.id}: ${n.writer} ${row.name} names it, and no record type of that name exists to write`];
  return [];
};

/** Rule 4: each register content it was specified to hold is held, by its fields. */
export const heldProblems = (n: Needed, rows: readonly Row[]): string[] => {
  const out: string[] = [];
  for (const h of n.holds) {
    const at = `${h.activity} "${h.item}"`;
    const item = rows.find((r) => r.activity === h.activity)?.contents.find((i) => i.item === h.item);
    if (!item) { out.push(`${at}: the register has no such content`); continue; }
    if (item.state !== "held") out.push(`${at}: is ${item.state}, not held`);
    for (const f of h.fields) if (!item.fields.includes(`${n.id}.${f}`)) out.push(`${at}: is not held by ${n.id}.${f}`);
  }
  return out;
};

const shapeAt = (at: string, s: Shape, built: unknown): string[] => {
  if (s.is === "theirs") return [];
  if (!isObject(built)) return [`${at} takes anything, and it is specified as ${show(fragmentOf(s))}`];
  const out: string[] = [];
  for (const [word, want] of Object.entries(fragmentOf(s))) {
    if (word === "required" || word === "properties" || word === "items") continue;
    const got = built[word];
    if (word === "additionalProperties") { if (got !== false) out.push(`${at} is open to any field`); continue; }
    if (word === "enum" ? !sameSet(got, want as readonly unknown[]) : !same(got, want)) out.push(`${at} has ${word} ${show(got)}, not ${show(want)}`);
  }
  if (s.is === "list") out.push(...shapeAt(`${at}[]`, s.of, built["items"]));
  if (s.is === "group") {
    const props = isObject(built["properties"]) ? built["properties"] : {};
    for (const [name, f] of Object.entries(s.fields)) if (name in props) out.push(...shapeAt(`${at}.${name}`, f.shape, props[name]));
  }
  return out;
};

/**
 * Rule 5: each field its schema defines has the specified shape: its type, the words it may be, its form, its bounds
 * and what a list holds. The record and every group in it are closed to a field nobody specified. A field the schema
 * does not define is rule 2's to say.
 */
export const shapeProblems = (n: Needed, schemaOf: SchemaOf): string[] => {
  const built = schemaOf(n.id);
  if (!isObject(built)) return [`${n.id}: it has no schema, so no field of it has a shape`];
  return shapeAt(n.id, group(n.fields), built).map((p) => `${n.id}: ${p.startsWith(`${n.id}.`) ? p.slice(n.id.length + 1) : p.replace(n.id, "the record")}`);
};

const requiredAt = (at: string, fields: Fields, built: unknown, common: readonly string[], part: boolean): string[] => {
  if (!isObject(built)) return [];
  const got = Array.isArray(built["required"]) ? built["required"].filter((r): r is string => typeof r === "string" && !common.includes(r)) : [];
  const want = Object.entries(fields).filter(([, f]) => f.required).map(([name]) => name);
  const out = [
    ...want.filter((w) => !got.includes(w)).map((w) => `${at}${w} may be left out, and a record must carry it`),
    ...(part ? [] : got.filter((g) => !want.includes(g)).map((g) => `${at}${g} must be carried, and the specification lets a record leave it out`)),
  ];
  const props = isObject(built["properties"]) ? built["properties"] : {};
  for (const [name, f] of Object.entries(fields)) {
    const below = inside(f.shape), next = props[name];
    if (below) out.push(...requiredAt(`${at}${name}${below.step}`, below.fields, f.shape.is === "list" && isObject(next) ? next["items"] : next, [], part));
  }
  return out;
};

/**
 * Rule 6: the fields a record must carry are the specified ones and no others, in the record and in every group. Its
 * id is the catalog's to require. A part of a type specified elsewhere asks only that its own are carried.
 */
export const requiredProblems = (n: Needed, schemaOf: SchemaOf): string[] => {
  const built = schemaOf(n.id);
  if (!isObject(built)) return [`${n.id}: it has no schema, so nothing says which fields a record must carry`];
  return requiredAt("", n.fields, built, Object.keys(COMMON), n.elsewhere !== undefined).map((p) => `${n.id}: ${p}`);
};

/** Rule 7: each reference points at the specified record type in the data model, and no other field of it is made a reference. */
export const refProblems = (n: Needed, refs: RefsOf): string[] => {
  const want = refsOf(n.fields), got = refs(n.id);
  if (!got) return want.length ? [`${n.id}: the data model has no record type of that name, so ${want.map((r) => r.field).join(", ")} ${want.length === 1 ? "points" : "point"} nowhere`] : [];
  const places = new Set(placesOf(n.fields));
  return [
    ...want.flatMap((w) => {
      const to = got.filter((g) => g.field === w.field).map((g) => g.to);
      if (to.length === 0) return [`${n.id}: ${w.field} is no reference in the data model, and it is specified to point at ${w.to}`];
      return to.includes(w.to) ? [] : [`${n.id}: ${w.field} points at ${to.join(", ")}, not at ${w.to}`];
    }),
    ...got.filter((g) => places.has(g.field) && !want.some((w) => w.field === g.field)).map((g) => `${n.id}: ${g.field} points at ${g.to}, and it is specified as no reference`),
  ];
};

/**
 * Rule 8: its schema takes every right record and refuses every wrong one, the given ones and the ones worked out.
 * A part of a type specified elsewhere gives no whole record, so the owner's specification asks this of the type.
 */
export const exampleProblems = (n: Needed, refusals: Refusals): string[] => {
  if (n.elsewhere !== undefined) return [];
  if (refusals(n.id, {}) === null) return [`${n.id}: it has no schema, so nothing takes its right records or refuses a wrong one`];
  return [
    ...n.right.flatMap((r, i) => (refusals(n.id, r) ?? []).map((f) => `${n.id}: its schema refuses right record ${i + 1} at ${f}`)),
    ...[...n.wrong, ...wrongsOf(n)].filter((w) => refusals(n.id, w.record)?.length === 0).map((w) => `${n.id}: its schema takes a wrong record: ${w.what}`),
  ];
};
