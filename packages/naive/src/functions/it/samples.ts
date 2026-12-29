// Test records for what an activity writes (./writing.ts): a record of any type, made from its own schema, in which every
// free text, day, figure and reference says who gave it and in which round. A reader of a run can then tell the words of
// an input from the words of the model, of a person and of code. Every value is a test value and stands for no business.
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { readDataModel } from "../../records/index.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Writing } from "./writing.ts";
import { registryOf, type Json, type Schema, Validator } from "../../records/validate.ts";

const registry = registryOf(), validator = new Validator(registry);
export type Node = { readonly [k: string]: unknown };
export const isJson = (v: unknown): v is Record<string, Json> => typeof v === "object" && v !== null && !Array.isArray(v);
const fileOf = (r: RecordHandle): string => r.schema.replace(/^.*\//, "");
const pointed = (s: Node, file: string): readonly [Node, string] => {
  if (typeof s["$ref"] !== "string") return [s, file];
  const [name, inside] = s["$ref"].split("#") as [string, string | undefined], home = name || file;
  let at = registry.get(home) as unknown as Node;
  for (const k of (inside ?? "").split("/").filter(Boolean)) at = at[k] as Node;
  return pointed(at, home);
};
const WORDS = ["test-value", "2026-01", "2026-Q1", "2026", "USD", "US", "a1", "A1", "1.0.0", "8.1.1", "09:00", "P1D", "1h", "test-value/a1", "test@example.com", "https://example.com", "0".repeat(40), "0".repeat(64)];

/** What stands at one place of a sample, or undefined for the plain test value. It sees the place as a field path and its schema. */
export type Say = (_at: string, _schema: Node) => Json | undefined;

/** A test value a schema accepts: what it requires, and the parts on the way to each path wanted. */
const made = (given: Node, home: string, wants: readonly (readonly string[])[], at: string, say: Say): Json => {
  const [s, file] = pointed(given, home);
  if (s["const"] !== undefined) return s["const"] as Json;
  const either = (s["oneOf"] ?? s["anyOf"]) as Node[] | undefined;
  if (either && s["type"] === undefined && !s["properties"]) return made(either.find((x) => x["type"] !== "null") ?? {}, file, wants, at, say);
  const type = Array.isArray(s["type"]) ? (s["type"] as string[]).find((t) => t !== "null") : s["type"];
  if (type === "object" || s["properties"]) {
    const props = (s["properties"] ?? {}) as Record<string, Node>;
    // Where the schema takes one of several shapes, the sample is the first one that has a wanted field, or simply the first.
    const shapes = (either ?? []).map((x) => (x["required"] ?? []) as string[]);
    const shape = shapes.find((r) => r.some((k) => wants.some((w) => w[0] === k))) ?? shapes[0] ?? [];
    const names = new Set([...((s["required"] ?? []) as string[]), ...shape, ...wants.flatMap((w) => w[0] !== undefined && props[w[0]] ? [w[0]] : [])]);
    return Object.fromEntries([...names].map((k) => [k, made(props[k] ?? {}, file, wants.filter((w) => w[0] === k).map((w) => w.slice(1)), at ? `${at}.${k}` : k, say)]));
  }
  if (type === "array") return Array.from({ length: Math.max(1, Number(s["minItems"] ?? 1)) }, () => made((s["items"] ?? {}) as Node, file, wants, `${at}[]`, say));
  const said = say(at, s);
  if (said !== undefined) return said;
  if (Array.isArray(s["enum"])) return (s["enum"] as Json[]).find((x) => x !== null) ?? null;
  if (type === "number" || type === "integer") return Number(s["minimum"] ?? (s["exclusiveMinimum"] === undefined ? 1 : Number(s["exclusiveMinimum"]) + 1));
  if (type === "boolean") return true;
  if (s["format"] === "date") return "2026-01-31";
  if (s["format"] === "date-time") return "2026-01-31T09:00:00.000Z";
  const pattern = typeof s["pattern"] === "string" ? new RegExp(s["pattern"], "u") : undefined;
  return WORDS.find((w) => (!pattern || pattern.test(w)) && w.length >= Number(s["minLength"] ?? 0)) ?? "";
};

/** What the schema of a type says is wrong with a value. */
export const wrongWith = (record: RecordHandle, value: Json): readonly string[] => validator.validate(value, registry.get(fileOf(record)) as Schema, fileOf(record)).map((w) => `${w.path}: ${w.message}`);

/** A record of the type with test values at each path, and what its schema says is wrong with it, if anything. */
export const sampleOf = (record: RecordHandle, paths: readonly string[], say: Say = () => undefined): { readonly value: Record<string, Json>; readonly wrong: readonly string[] } => {
  const file = fileOf(record), schema = registry.get(file) as Schema, node = schema as unknown as Node;
  const wants: (readonly string[])[] = paths.map((p) => p.replaceAll("[]", "").split("."));
  let value = made(node, file, wants, "", say) as Record<string, Json>, wrong = validator.validate(value as Json, schema, file);
  // A rule across fields may ask for one more field beside those the schema always requires.
  for (let round = 0; wrong.length && round < 5; round++) {
    for (const w of wrong) {
      const lacks = /'?([\w-]+)'? is (?:a required property|a dependency of)/.exec(w.message)?.[1];
      if (lacks !== undefined) wants.push([...w.path.replace(/^(record\b|\(root\))/, "").split(/[/.]/).filter((x) => x !== "" && !/^\d+$/.test(x)), lacks]);
    }
    value = made(node, file, wants, "", say) as Record<string, Json>;
    wrong = validator.validate(value as Json, schema, file);
  }
  return { value, wrong: wrong.map((w) => `${w.path}: ${w.message}`) };
};

/** Every single value of a record with its place, a list's place written with `[]`. */
export const leavesOf = (v: unknown, at = ""): readonly (readonly [string, Json])[] =>
  Array.isArray(v) ? v.flatMap((x) => leavesOf(x, `${at}[]`)) : isJson(v) ? Object.entries(v).flatMap(([k, x]) => leavesOf(x, at ? `${at}.${k}` : k)) : v === undefined ? [] : [[at, v as Json]];

const partsIn = (path: string): readonly string[] => path.replaceAll("[]", ".[]").split(".");
const putAt = (value: Json | undefined, steps: readonly string[], to: Json): Json => {
  const [k, ...more] = steps;
  if (k === undefined) return to;
  if (k === "[]") return Array.isArray(value) && value.length ? value.map((x) => putAt(x, more, to)) : [putAt(undefined, more, to)];
  if (Array.isArray(value)) return value.map((x) => putAt(x, steps, to));
  const o = isJson(value) ? value : {};
  return { ...o, [k]: putAt(o[k], more, to) };
};
/** The value with something else at one place, in every item of a list on the way. A path that starts with `[]` starts in a list. */
export const put = (value: Json | undefined, path: string, to: Json): Json => putAt(value, partsIn(path).filter((x) => x !== ""), to);
export const stepsIn = (path: string): readonly string[] => path.replaceAll("[]", "").split(".");

/** The value with everything at one path left out. */
export const without = (value: unknown, path: readonly string[]): unknown => {
  if (Array.isArray(value)) return value.map((x) => without(x, path));
  const [k, ...more] = path;
  if (!isJson(value) || k === undefined) return value;
  return Object.fromEntries(Object.entries(value).flatMap(([name, v]) => name !== k ? [[name, v]] : more.length ? [[name, without(v, more)]] : []));
};

const refsOf = new Map(readDataModel().records.map((r) => [r.id, new Map((r.refs ?? []).map((x) => [x.field, x.to]))] as const));
/** The type a field of a record points at, or undefined when it is no reference. */
export const pointsAt = (type: string, at: string): string | undefined => { const refs = refsOf.get(type), to = refs?.get(at) ?? refs?.get(at.replace(/\[\]$/, "")); return to !== undefined && refsOf.has(to) ? to : undefined; };
/** The id a type's test record has. A type kept in one file has the id the store gives it. */
export const idOf = (r: RecordHandle): string => onlyIdOf(placeOf(r)) ?? `test-${r.id}`;
/** The id the test record of an input has, which begins as the specification says where it says so. */
export const inputId = (s: Writing, r: RecordHandle): string => { const named = s.inputs.find((i) => i.record.id === r.id)?.named; return named === undefined ? idOf(r) : `${named}test`; };
/** The file a record is kept in, from the business's folder. */
export const keptAt = (r: RecordHandle, id: string): string => (filesOf(r)[0] ?? `${placeOf(r)}/*.json`).replace("*", id);

/** Whether a schema takes any words, so a sample can say in them who gave it. */
export const free = (s: Node): boolean => s["type"] === "string" && s["pattern"] === undefined && s["format"] === undefined && s["enum"] === undefined && Number(s["maxLength"] ?? 1000) >= 120;

/** The round a value belongs to. An input that changes goes from the first to the second. */
export type Round = 1 | 2;
/** A day, a moment or a figure moved on by whole steps, so two rounds and two givers never say the same. Undefined for any other schema. */
export const moved = (s: Node, step: number, day = "2026-01-01"): Json | undefined => {
  const on = new Date(Date.parse(`${day}T00:00:00Z`) + step * 86_400_000).toISOString();
  if (s["format"] === "date") return on.slice(0, 10);
  if (s["format"] === "date-time") return `${on.slice(0, 10)}T09:00:00.000Z`;
  if (s["type"] !== "number" && s["type"] !== "integer") return undefined;
  const least = Number(s["minimum"] ?? (s["exclusiveMinimum"] === undefined ? 1 : Number(s["exclusiveMinimum"]) + 1)), most = Number(s["maximum"] ?? Infinity);
  return least + step <= most ? least + step : undefined;
};
