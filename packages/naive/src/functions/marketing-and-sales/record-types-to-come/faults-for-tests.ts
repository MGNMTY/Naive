// What is wrong with a specified record type, and what the built one does not have of it. Read by the two tests beside this
// folder.
import { definesPath, type Register } from "../../../checks/check-document-contents.ts";
import { parseFieldPath, schemaHasPath } from "../../../core/field-path.ts";
import { readDataModel, readSchema } from "../../../records/index.ts";
import { catalogProblems, schemaOf, type Shapes } from "../../../records/record-catalog.ts";
import { Validator, registryOf } from "../../../records/validate.ts";
import type { Closes, HeldOn, TypeToCome, Writer } from "./shape.ts";

const topOf = (path: string): string => (path.split(".")[0] ?? "").replace(/\[\]$/, "");

/** What is wrong with the activities said to write a type: `has` tells whether the type defines a field. */
const writerFaults = (id: string, writers: readonly Writer[], has: (_path: string) => boolean, known: ReadonlySet<string>, register: Register): readonly string[] => [
  ...writers.flatMap((w) => [
    ...(register.rows.some((r) => r.activity === w.activity) ? [] : [`${id}: its writer ${w.activity} is no activity of this function`]),
    ...w.fills.filter((f) => !has(f)).map((f) => `${id}: ${w.activity} fills ${f}, which the type does not define`),
    ...w.reads.filter((r) => !known.has(r)).map((r) => `${id}: ${w.activity} reads ${r}, which is no record type`),
    ...[w.missing, w.notGoodEnough, w.changed, w.takenBack].flatMap((a) => "days" in a && a.days < 1 ? [`${id}: ${w.activity} waits with no time limit`] : []),
  ]),
  ...(writers.length ? [] : [`${id} has no activity that writes it`]),
];

/** What is wrong with the contents a type is said to hold. */
const closesFaults = (id: string, closes: readonly Closes[], has: (_path: string) => boolean, register: Register): readonly string[] => [
  ...closes.flatMap((c) => {
    const item = register.rows.find((r) => r.activity === c.activity)?.contents.find((x) => x.item === c.item);
    return [
      ...(item ? [] : [`${id} closes "${c.item}" of ${c.activity}, which is no content of its document`]),
      ...(item?.state === "held" && !definesPath(id, "id") ? [`${id} closes "${c.item}" of ${c.activity}, which is held already`] : []),
      ...(c.fields.length ? [] : [`${id} closes "${c.item}" with no field`]),
      ...c.fields.filter((f) => !has(f)).map((f) => `${id} closes "${c.item}" with ${f}, which the type does not define`),
    ];
  }),
  ...(closes.length ? [] : [`${id} closes no content of any document`]),
];

/** What is wrong with a draft whose contents are on a type that exists. `still` names types that are waited for. */
export const heldOnFaults = (h: HeldOn, still: readonly string[], register: Register): readonly string[] => {
  const has = (path: string): boolean => definesPath(h.type, path);
  return [...writerFaults(h.type, h.writers, has, new Set([...readDataModel().records.map((r) => r.id), ...still]), register), ...closesFaults(h.type, h.closes, has, register)];
};

/** Everything wrong with the specification itself. Empty when a person can read it and trust it. */
export const faultsOf = (t: TypeToCome, all: readonly TypeToCome[], register: Register, shapes: Shapes): readonly string[] => {
  const e = t.entry, out: string[] = [], model = readDataModel().records;
  const known = new Set([...model.map((r) => r.id), ...all.map((x) => x.entry.id)]);
  out.push(...catalogProblems({ function: t.owner ?? "shared", types: [e] }, shapes, known, () => t.owner));
  const schema = schemaOf(e, shapes), has = (path: string): boolean => { const steps = parseFieldPath(path); return steps !== null && schemaHasPath(schema as never, steps); };
  out.push(...writerFaults(e.id, t.writers, has, new Set([...known, ...t.waitingRefs.map((x) => x.to)]), register));
  // A field no activity fills has no reason to be there, and one the first draft must have needs somebody who fills it.
  const filled = new Set(t.writers.flatMap((w) => w.fills.map(topOf)));
  for (const p of Object.keys(e.properties)) if (!filled.has(p)) out.push(`${e.id}: no activity fills ${p}`);
  out.push(...closesFaults(e.id, t.closes, has, register));
  if (!t.nearest.length) out.push(`${e.id} does not say which type is nearest to it`);
  for (const n of t.nearest) if (!known.has(n.type)) out.push(`${e.id} compares itself with ${n.type}, which is no record type`);
  const validator = new Validator(new Map<string, unknown>([...registryOf(), [`${e.id}.schema.json`, schema]]) as never);
  for (const [n, x] of t.examples.entries()) for (const p of validator.validate(JSON.parse(JSON.stringify(x)), schema as never, `${e.id}.schema.json`)) out.push(`${e.id}: test record ${n + 1} is not valid at ${p.path}: ${p.message}`);
  const every = (v: unknown, at: string): void => {
    if (typeof v !== "object" || v === null) return;
    const node = v as { readonly type?: string; readonly description?: string; readonly properties?: Record<string, unknown>; readonly items?: unknown; readonly additionalProperties?: unknown };
    if (node.properties && node.additionalProperties !== false) out.push(`${e.id}: ${at} is an object open to any field`);
    for (const [k, p] of Object.entries(node.properties ?? {})) { if (!(p as { description?: string }).description && k !== "value" && k !== "currency") out.push(`${e.id}: ${at}.${k} says nothing about itself`); every(p, `${at}.${k}`); }
    if (node.items) every(node.items, `${at}[]`);
  };
  every({ properties: e.properties, additionalProperties: false }, e.id);
  if (/[\u2014\u2013]/.test(JSON.stringify(t))) out.push(`${e.id} uses a long dash`);
  return out;
};

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
/** What of a specified schema a built one does not have, or has otherwise, by path. The built one may say more in words. */
const unlike = (want: unknown, got: unknown, at: string): readonly string[] => {
  if (Array.isArray(want) || typeof want !== "object" || want === null) return same(want, got) ? [] : [`${at} is ${JSON.stringify(got) ?? "not there"} and not ${JSON.stringify(want)}`];
  if (typeof got !== "object" || got === null) return [`${at} is not there`];
  return Object.entries(want).flatMap(([k, v]) => ["description", "title", "$id", "$schema", "x-schema-version"].includes(k) && typeof v === "string" ? [] : unlike(v, (got as Record<string, unknown>)[k], `${at}.${k}`));
};

/**
 * The writers whose row does not name the type, and the contents nobody holds. A content is held when the activity's own
 * record holds it in these fields, or when the document reads it from this type and its note names each of them.
 */
export const unheldOf = (h: HeldOn, register: Register): readonly string[] => [
  ...h.writers.filter((w) => !register.rows.find((r) => r.activity === w.activity)?.writes.includes(h.type)).map((w) => `${w.activity} does not write ${h.type}`),
  ...h.closes.filter((c) => {
    const now = register.rows.find((r) => r.activity === c.activity)?.contents.find((x) => x.item === c.item);
    return !(now?.state === "held" && c.fields.every((f) => now.fields.includes(`${h.type}.${f}`))) && !(now?.fix === "other-record" && now.holder === h.type && c.fields.every((f) => now.note.includes(`${h.type}.${f}`)));
  }).map((c) => `"${c.item}" of ${c.activity} is not held by ${c.fields.join(", ")}`),
];

type Model = ReturnType<typeof readDataModel>["records"];
/** Whether the data model says that a field of a record type names a record of another. */
export const refersTo = (type: string, field: string, to: string, model: Model = readDataModel().records): boolean => model.find((r) => r.id === type)?.refs?.some((x) => x.field === field && x.to === to) ?? false;

/** What the built type does not have of its specification, but for the references that wait for a type of another function. Empty once it is built to it. */
export const missingOf = (t: TypeToCome, register: Register, shapes: Shapes, model: Model = readDataModel().records, read: (_schema: string) => unknown = readSchema): readonly string[] => {
  const e = t.entry, out: string[] = [], built = model.find((r) => r.id === e.id);
  if (!built?.schema) return [`${e.id} is not in the data model`];
  if (built.data !== e.data) out.push(`${e.id} is ${built.data ?? "of no class"} in the data model and ${e.data} here`);
  if (built.function !== t.owner) out.push(`${e.id} belongs to ${built.function ?? "the whole business"} in the data model and to ${t.owner ?? "the whole business"} here`);
  out.push(...unlike(schemaOf(e, shapes), read(built.schema.replace(/^.*\//, "")), e.id));
  for (const r of e.refs ?? []) if (!refersTo(e.id, r.field, r.to, model)) out.push(`${e.id}.${r.field} is no reference to ${r.to}`);
  out.push(...unheldOf({ type: e.id, writers: t.writers, closes: t.closes }, register));
  return out;
};
