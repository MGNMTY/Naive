// What an activity still lacks against its specification (./writing.ts). It runs the activity's own entry guard and exit
// check over records made for the case, so a declaration alone never passes: the entry has to refuse each input the
// specification says to wait for, and the exit has to refuse a record with any specified field left out.
import { valueOf, type Element } from "../metamodel/element.ts";
import { valuesAt } from "../../core/field-path.ts";
import { placeOf } from "../../engine/program/acts.ts";
import type { Activity, Facts, Rec, Task } from "../../engine/program/program.ts";
import { registryOf, type Schema, Validator, type Json } from "../../records/validate.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import type { InputRule, Write, Writing } from "./writing.ts";

const registry = registryOf(), validator = new Validator(registry);
type Node = { readonly [k: string]: unknown };
const fileOf = (r: RecordHandle): string => r.schema.replace(/^.*\//, "");
const pointed = (s: Node, file: string): readonly [Node, string] => {
  if (typeof s["$ref"] !== "string") return [s, file];
  const [name, inside] = s["$ref"].split("#") as [string, string | undefined], home = name || file;
  let at = registry.get(home) as unknown as Node;
  for (const k of (inside ?? "").split("/").filter(Boolean)) at = at[k] as Node;
  return pointed(at, home);
};
const WORDS = ["test-value", "2026-01", "2026-Q1", "2026", "USD", "US", "a1", "A1", "1.0.0", "8.1.1", "09:00", "P1D", "1h", "test-value/a1", "test@example.com", "https://example.com", "0".repeat(40), "0".repeat(64)];

/** A test value a schema accepts: what it requires, and the parts on the way to each path wanted. */
const made = (given: Node, home: string, wants: readonly (readonly string[])[]): Json => {
  const [s, file] = pointed(given, home);
  if (s["const"] !== undefined) return s["const"] as Json;
  if (Array.isArray(s["enum"])) return (s["enum"] as Json[]).find((x) => x !== null) ?? null;
  const either = (s["oneOf"] ?? s["anyOf"]) as Node[] | undefined;
  if (either && s["type"] === undefined && !s["properties"]) return made(either.find((x) => x["type"] !== "null") ?? {}, file, wants);
  const type = Array.isArray(s["type"]) ? (s["type"] as string[]).find((t) => t !== "null") : s["type"];
  if (type === "object" || s["properties"]) {
    const props = (s["properties"] ?? {}) as Record<string, Node>;
    // Where the schema takes one of several shapes, the sample is the first one that has a wanted field, or simply the first.
    const shapes = (either ?? []).map((x) => (x["required"] ?? []) as string[]);
    const shape = shapes.find((r) => r.some((k) => wants.some((w) => w[0] === k))) ?? shapes[0] ?? [];
    const names = new Set([...((s["required"] ?? []) as string[]), ...shape, ...wants.flatMap((w) => w[0] !== undefined && props[w[0]] ? [w[0]] : [])]);
    return Object.fromEntries([...names].map((k) => [k, made(props[k] ?? {}, file, wants.filter((w) => w[0] === k).map((w) => w.slice(1)))]));
  }
  if (type === "array") return Array.from({ length: Math.max(1, Number(s["minItems"] ?? 1)) }, () => made((s["items"] ?? {}) as Node, file, wants));
  if (type === "number" || type === "integer") return Number(s["minimum"] ?? (s["exclusiveMinimum"] === undefined ? 1 : Number(s["exclusiveMinimum"]) + 1));
  if (type === "boolean") return true;
  if (s["format"] === "date") return "2026-01-31";
  if (s["format"] === "date-time") return "2026-01-31T09:00:00.000Z";
  const pattern = typeof s["pattern"] === "string" ? new RegExp(s["pattern"], "u") : undefined;
  return WORDS.find((w) => (!pattern || pattern.test(w)) && w.length >= Number(s["minLength"] ?? 0)) ?? "";
};

/** A record of the type with test values at each path, and what its schema says is wrong with it, if anything. */
export const sampleOf = (record: RecordHandle, paths: readonly string[]): { readonly value: Record<string, Json>; readonly wrong: readonly string[] } => {
  const file = fileOf(record), schema = registry.get(file) as Schema, node = schema as unknown as Node;
  const wants = paths.map((p) => p.replaceAll("[]", "").split("."));
  const value = made(node, file, wants) as Record<string, Json>;
  let wrong = validator.validate(value as Json, schema, file);
  // A rule across fields may ask for one more field beside those the schema always requires.
  for (let round = 0; wrong.length && round < 5; round++) {
    for (const w of wrong) {
      const lacks = /'?([\w-]+)'? is (?:a required property|a dependency of)/.exec(w.message)?.[1];
      const prop = lacks === undefined ? undefined : (node["properties"] as Record<string, Node>)[lacks];
      if (lacks !== undefined && prop !== undefined && !w.path.includes("/")) value[lacks] = made(prop, file, []);
    }
    wrong = validator.validate(value as Json, schema, file);
  }
  return { value, wrong: wrong.map((w) => `${w.path}: ${w.message}`) };
};

/** The value with everything at one path left out. */
const without = (value: unknown, path: readonly string[]): unknown => {
  if (Array.isArray(value)) return value.map((x) => without(x, path));
  const [k, ...more] = path;
  if (typeof value !== "object" || value === null || k === undefined) return value;
  return Object.fromEntries(Object.entries(value).flatMap(([name, v]) => name !== k ? [[name, v]] : more.length ? [[name, without(v, more)]] : []));
};
const cut = (r: Rec, path: string): Rec => ({ ...r, value: without(r.value, path.replaceAll("[]", "").split(".")) as Rec["value"] });

/** Whether a record is filled at a path: something is there, and it is not empty. */
export const filled = (value: unknown, path: string): boolean =>
  valuesAt(value, path).some((v) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0));

/** The record a write leaves in the business's folder: the record itself, or the request that asks another function for it. */
export const left = (w: Write): RecordHandle => w.act === "ask" ? Request : w.record;

const recordFor = (s: Writing, w: Write): Rec => w.act === "ask"
  ? { id: `ask-${w.record.id}`, value: { id: `ask-${w.record.id}`, wants: w.record.id, about: "test value", from: s.activity, basis: s.inputs.map((i) => `${i.record.id}/test-value`), raised: "2026-01-31", status: "requested" } }
  : { id: "test-value", value: sampleOf(w.record, Object.keys(w.fields)).value };
const put = (value: Json, path: readonly string[], to: Json): Json => {
  const [k, ...more] = path;
  if (k === undefined) return to;
  if (Array.isArray(value)) return value.map((x) => put(x, path, to));
  const o = value as Record<string, Json>;
  return { ...o, [k]: put(o[k] ?? {}, more, to) };
};
/** An input as it is when there is work to do: good enough, and saying what calls for the activity. */
export const inputFor = (i: InputRule): Rec => ({ id: "test-value", value: Object.entries(i.calls ?? {}).reduce((v, [p, to]) => put(v, p.replaceAll("[]", "").split("."), to) as Record<string, Json>, sampleOf(i.record, [...i.enough.fields, ...Object.keys(i.calls ?? {})]).value) });
/** What the schema says is wrong with that input, if anything. */
export const inputWrong = (i: InputRule): readonly string[] => validator.validate(inputFor(i).value as Json, registry.get(fileOf(i.record)) as Schema, fileOf(i.record)).map((w) => `${w.path}: ${w.message}`);

type Placed = readonly (readonly [string, Rec])[];
/** What the guards read when these records are there, every judge task of the activity having given its first answer. */
const facts = (placed: Placed, a: Activity): Facts => {
  const records = new Map<string, Rec[]>();
  for (const [place, r] of placed) records.set(place, [...(records.get(place) ?? []).filter((x) => x.id !== r.id), r]);
  const judged = Object.entries(a.tasks).flatMap(([id, t]) => t.kind === "judge" ? [[id, new Map([...(records.get(t.judges) ?? [])].map((r) => [r.id, t.answers[0] ?? ""]))] as const] : []);
  return { today: "2026-01-31", records, met: new Set(a.entry.needs ?? []), verdicts: new Map(judged) };
};
const placeWritten = (t: Task): string | null => "writes" in t && typeof t.writes === "string" ? t.writes : null;

/** What the activity still lacks against its specification, one sentence each; nothing when it does all of it. */
export const lacks = (s: Writing, e: Element, a: Activity): readonly string[] => {
  const out: string[] = [];
  const outputs = valueOf(e.outputs) ?? [], inputs = valueOf(e.inputs) ?? [];
  const names = (list: readonly { readonly record: { readonly id: string } }[], r: RecordHandle): boolean => list.some((x) => x.record.id === r.id && !("owed" in x.record));
  for (const r of new Set(s.writes.map(left))) if (!names(outputs, r)) out.push(`its outputs do not name ${r.id}`);
  for (const i of s.inputs) if (!names(inputs, i.record)) out.push(`its inputs do not name ${i.record.id}`);
  const written = new Set(Object.values(a.tasks).map(placeWritten));
  for (const r of new Set(s.writes.map(left))) if (!written.has(placeOf(r))) out.push(`no task of it writes ${r.id}`);

  const begin: Placed = s.inputs.map((i) => [placeOf(i.record), inputFor(i)] as const);
  if (!a.entry.holds(facts(begin, a))) out.push("it does not begin with every input there");
  for (const i of s.inputs) {
    const place = placeOf(i.record), rest = begin.filter(([p]) => p !== place);
    const begins = a.entry.holds(facts(rest, a)), goes = i.missing.does === "go on";
    if (begins !== goes) out.push(goes ? `it waits for ${i.record.id}, which it can go on without` : `it begins with no ${i.record.id}`);
    for (const f of i.enough.fields) {
      const weak = a.entry.holds(facts([...rest, [place, cut(inputFor(i), f)]], a)), may = i.weak.does === "go on";
      if (weak !== may) out.push(may ? `it waits for ${i.record.id}.${f}, which it can go on without` : `it begins with ${i.record.id}.${f} left empty`);
    }
  }

  const end: Placed = [...begin, ...s.writes.map((w) => [placeOf(left(w)), recordFor(s, w)] as const)];
  if (!a.exit.check(facts(end, a)).ok) out.push("it is not done with every record it is to write there");
  if (!a.exit.check(facts(end.filter(([p, r]) => !s.writes.some((w) => w.onlyIf !== undefined && w.act !== "modify" && p === placeOf(left(w)) && r.id === recordFor(s, w).id)), a)).ok) out.push("it is not done where nothing calls for what it writes only sometimes");
  for (const w of s.writes) {
    const place = placeOf(left(w)), mine = recordFor(s, w);
    // Before a modify the record is there as the activity found it, so a record nobody touched must not count as done.
    const before = w.act === "modify" ? begin.filter(([p]) => p === place) : [];
    const rest = [...end.filter(([p, r]) => p !== place || r.id !== mine.id), ...before];
    if (w.onlyIf === undefined && a.exit.check(facts(rest, a)).ok) out.push(w.act === "ask" ? `it is done without asking for ${w.record.id}` : w.act === "modify" ? `it is done with ${w.record.id} as it found it` : `it is done with no ${w.record.id}`);
    if (w.act !== "ask") for (const f of Object.keys(w.fields)) {
      if (a.exit.check(facts([...rest, [place, cut(mine, f)]], a)).ok) out.push(`it is done with ${w.record.id}.${f} left empty`);
    }
  }
  return out;
};
