// What is wrong with a specified record type before it exists, and what is missing until it does. Read by the two tests
// beside this folder.
import { definesPath, type Register } from "../../../checks/check-document-contents.ts";
import { parseFieldPath, schemaHasPath } from "../../../core/field-path.ts";
import { readDataModel, readSchema } from "../../../records/index.ts";
import { catalogProblems, schemaOf, type Shapes } from "../../../records/record-catalog.ts";
import { Validator, registryOf } from "../../../records/validate.ts";
import type { TypeToCome } from "./shape.ts";

const FUNCTION = "marketing-and-sales";
const topOf = (path: string): string => (path.split(".")[0] ?? "").replace(/\[\]$/, "");

/** Everything wrong with the specification itself. Empty when a person can read it and trust it. */
export const faultsOf = (t: TypeToCome, all: readonly TypeToCome[], register: Register, shapes: Shapes): readonly string[] => {
  const e = t.entry, out: string[] = [], model = readDataModel().records;
  const known = new Set([...model.map((r) => r.id), ...all.map((x) => x.entry.id)]);
  out.push(...catalogProblems({ function: FUNCTION, types: [e] }, shapes, known, () => FUNCTION));
  const schema = schemaOf(e, shapes), has = (path: string): boolean => { const steps = parseFieldPath(path); return steps !== null && schemaHasPath(schema as never, steps); };
  for (const w of t.writers) {
    if (!register.rows.some((r) => r.activity === w.activity)) out.push(`${e.id}: its writer ${w.activity} is no activity of this function`);
    for (const f of w.fills) if (!has(f)) out.push(`${e.id}: ${w.activity} fills ${f}, which the type does not define`);
    for (const r of w.reads) if (!known.has(r) && !t.waitingRefs.some((x) => x.to === r)) out.push(`${e.id}: ${w.activity} reads ${r}, which is no record type`);
    for (const a of [w.missing, w.notGoodEnough, w.changed, w.takenBack]) if ("days" in a && a.days < 1) out.push(`${e.id}: ${w.activity} waits with no time limit`);
  }
  if (!t.writers.length) out.push(`${e.id} has no activity that writes it`);
  // A field no activity fills has no reason to be there, and one the first draft must have needs somebody who fills it.
  const filled = new Set(t.writers.flatMap((w) => w.fills.map(topOf)));
  for (const p of Object.keys(e.properties)) if (!filled.has(p)) out.push(`${e.id}: no activity fills ${p}`);
  for (const c of t.closes) {
    const item = register.rows.find((r) => r.activity === c.activity)?.contents.find((x) => x.item === c.item);
    if (!item) out.push(`${e.id} closes "${c.item}" of ${c.activity}, which is no content of its document`);
    else if (item.state === "held" && !definesPath(e.id, "id")) out.push(`${e.id} closes "${c.item}" of ${c.activity}, which is held already`);
    if (!c.fields.length) out.push(`${e.id} closes "${c.item}" with no field`);
    for (const f of c.fields) if (!has(f)) out.push(`${e.id} closes "${c.item}" with ${f}, which the type does not define`);
  }
  if (!t.closes.length) out.push(`${e.id} closes no content of any document`);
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

/** What is still missing before the type can be used. Empty once it is built to its specification. */
export const missingOf = (t: TypeToCome, register: Register, shapes: Shapes, model = readDataModel().records, read: (_schema: string) => unknown = readSchema): readonly string[] => {
  const e = t.entry, out: string[] = [], built = model.find((r) => r.id === e.id);
  if (!built?.schema) return [`${e.id} is not in the data model`];
  if (built.data !== e.data) out.push(`${e.id} is ${built.data ?? "of no class"} in the data model and ${e.data} here`);
  if (built.function !== FUNCTION) out.push(`${e.id} belongs to ${built.function ?? "no function"} in the data model`);
  out.push(...unlike(schemaOf(e, shapes), read(built.schema), e.id));
  // A reference left out until its type exists is owed for as long as the type is without it.
  for (const r of [...e.refs ?? [], ...t.waitingRefs]) if (!built.refs?.some((x) => x.field === r.field && x.to === r.to)) out.push(`${e.id}.${r.field} is no reference to ${r.to}`);
  for (const w of t.writers) if (!register.rows.find((r) => r.activity === w.activity)?.writes.includes(e.id)) out.push(`${w.activity} does not write ${e.id}`);
  // A content is closed when the activity's own record holds it in these fields, or when the document reads it from this type.
  for (const c of t.closes) {
    const now = register.rows.find((r) => r.activity === c.activity)?.contents.find((x) => x.item === c.item);
    const held = now?.state === "held" && c.fields.every((f) => now.fields.some((x) => x === `${e.id}.${f}`)), elsewhere = now?.fix === "other-record" && now.holder === e.id;
    if (!held && !elsewhere) out.push(`"${c.item}" of ${c.activity} is not held by ${c.fields.join(", ")}`);
  }
  return out;
};
