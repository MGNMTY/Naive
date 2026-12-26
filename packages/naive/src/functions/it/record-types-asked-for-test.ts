// The record types IT asks for (./record-types-asked-for/), as acceptance tests.
//   node packages/naive/src/functions/it/record-types-asked-for-test.ts                    the specifications hold together
//   node packages/naive/src/functions/it/record-types-asked-for-test.ts --accept [job-run]  what has to be true once a type is written
//
// The second run fails today, because no type is written: a person agrees the specification first. The first run also
// proves the second one: it takes each type as it would be if written right, and then wrong in each way that matters, such
// as a field of another kind or a pointer left out, and every wrong one has to be found. Every value here is a test value.
import { readFileSync } from "node:fs";
import type { Item, Register } from "../../checks/check-document-contents.ts";
import { isFieldPath, parseFieldPath, schemaHasPath } from "../../core/field-path.ts";
import { readDataModel, readSchema } from "../../records/index.ts";
import type { SchemaFragment, Shapes } from "../../records/record-catalog.ts";
import { registryOf, Validator, type Json, type Schema } from "../../records/validate.ts";
import { valueOf } from "../metamodel/element.ts";
import { pcfElements } from "../metamodel/pcf-elements.ts";
import { ASKED_FOR, CHOICES, MOVED, OWNED_ELSEWHERE, REFUSED } from "./record-types-asked-for/index.ts";
import { refsOf, schemaFor, unlike } from "./record-types-asked-for/schema-of.ts";
import { WRITTEN } from "./built.ts";
import { WRITING } from "./what-it-writes.ts";
import type { AskedFor, Content, Kind } from "./record-types-asked-for/shape.ts";

const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const shapes = (JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")) as { readonly shapes: Shapes }).shapes;
const itemOf = (c: Content, rows = register.rows): Item | undefined => rows.find((r) => r.activity === c.activity)?.contents[c.at];
const named = (c: Content): string => `${c.activity} content ${c.at}`;
const types = new Map(readDataModel().records.map((r) => [r.id, r] as const));
const pointsAt = (k: Kind): string | null => typeof k === "string" ? null : "id" in k ? k.id : "ids" in k ? k.ids : null;

const sample = (k: Kind): unknown => {
  if (typeof k !== "string") return "one_of" in k ? k.one_of[0] : "ids" in k ? ["test-a"] : "test-a";
  switch (k) {
    case "text": return "Test words";
    case "texts": return ["Test words"];
    case "day": return "2027-05-20";
    case "moment": return "2027-05-20T09:00:00.000Z";
    case "number": return 1;
    case "money": return { value: 100, currency: "USD" };
    case "yes-no": return true;
  }
};
/** Puts a value at a field path, making each object and list of one on the way. */
const put = (record: Record<string, unknown>, path: string, value: unknown): void => {
  const names = path.split(".");
  let at = record;
  for (const [i, part] of names.entries()) {
    const name = part.replace("[]", ""), last = i === names.length - 1;
    if (last) { at[name] = value; return; }
    at = part.endsWith("[]") ? ((at[name] ??= [{}]) as Record<string, unknown>[])[0]! : ((at[name] ??= {}) as Record<string, unknown>);
  }
};
const recordOf = (t: AskedFor, change: { readonly without?: string; readonly set?: readonly [string, unknown] } = {}): Record<string, unknown> => {
  const out: Record<string, unknown> = { id: "test-a" };
  const { without } = change, inside = without?.lastIndexOf(".") ?? -1;
  // A part whose one field is left out is still there, and empty.
  if (without !== undefined && inside > 0) { const part = without.slice(0, inside); put(out, part.replace(/\[\]$/, ""), part.endsWith("[]") ? [{}] : {}); }
  for (const [path, [kind]] of Object.entries(t.fields)) {
    if (without !== undefined && (path === without || path.startsWith(`${without}[]`) || path.startsWith(`${without}.`))) continue;
    put(out, path, change.set?.[0] === path ? change.set[1] : sample(kind));
  }
  return out;
};

/** A record type as it stands: its entry in the data model, its schema, the activities that name it among their outputs, and the register. */
type Entry = { readonly data?: string | undefined; readonly function?: string | null | undefined; readonly route?: string | undefined; readonly refs?: readonly { readonly field: string; readonly to: string }[] | undefined };
type Written = { readonly entry: Entry; readonly schema: SchemaFragment; readonly writers: readonly string[]; readonly rows: Register["rows"] };
const written = (t: AskedFor): Written | null => {
  const entry = types.get(t.type);
  if (!entry?.schema) return null;
  const names = (e: (typeof pcfElements)[number]): boolean => (valueOf(e.outputs) ?? []).some((o) => "record" in o && (o.record as { readonly id: string }).id === t.type && !("owed" in o.record));
  return { entry, schema: readSchema(entry.schema.replace(/^.*\//, "")) as unknown as SchemaFragment, writers: pcfElements.filter(names).map((e) => e.id), rows: register.rows };
};

/** What is not yet so of a type that is written, one sentence each. */
const lacks = (t: AskedFor, now: Written | null = written(t)): readonly string[] => {
  const out: string[] = [];
  if (!now) return ["it is not a record type yet"];
  const { entry } = now;
  if (entry.data !== t.class) out.push(`it is ${entry.data} and not ${t.class}`);
  if (entry.function !== "it") out.push("it does not belong to IT");
  if (entry.route !== t.folder) out.push(`it is kept in ${entry.route ?? "no folder"} and not in ${t.folder}`);
  const refs = entry.refs ?? [], asked = refsOf(t);
  for (const r of asked) if (!refs.some((x) => x.field === r.field && x.to === r.to)) out.push(`${r.field} is not declared to point at a ${r.to}`);
  for (const r of refs) if (!asked.some((x) => x.field === r.field && x.to === r.to)) out.push(`${r.field} points at a ${r.to}, and nobody asked for it`);
  // The whole definition, in both directions: kinds, words of a list, required fields, moves and nothing beside them.
  out.push(...unlike(schemaFor(t, shapes), now.schema, t.type));
  for (const f of Object.keys(t.computed)) if (isFieldPath(f) && schemaHasPath(now.schema as never, parseFieldPath(f)!)) out.push(`${f} is stored, and it is worked out`);
  const file = `${t.type}.schema.json`, validator = new Validator(new Map<string, Schema>([...registryOf(), [file, now.schema as unknown as Schema]]));
  const wrongs = (v: Record<string, unknown>): readonly string[] => validator.validate(v as Json, now.schema as unknown as Schema, file).map((w) => `${w.path}: ${w.message}`);
  const whole = wrongs(recordOf(t));
  if (whole.length) out.push(`a whole record is refused: ${whole.join("; ")}`);
  for (const r of [...t.required, ...t.required_inside ?? []]) if (!wrongs(recordOf(t, { without: r })).length) out.push(`a record with no ${r} is taken`);
  for (const [f, [k]] of Object.entries(t.fields)) {
    if (typeof k !== "string" && "one_of" in k && !wrongs(recordOf(t, { set: [f, "test-of-no-such-word"] })).length) out.push(`${f} takes a word that is not in its list`);
    if (k === "day" && !wrongs(recordOf(t, { set: [f, "last week"] })).length) out.push(`${f} takes what is not a day`);
  }
  for (const w of t.writers) if (!now.writers.includes(w)) out.push(`${w} does not name it among its outputs`);
  // An activity that writes the type holds the content itself. Another one reads it there, and its row says where.
  for (const h of t.holds) {
    const item = itemOf(h, now.rows);
    if (!t.writers.includes(h.activity)) { if (item?.fix !== "other-record" || item.holder !== t.type) out.push(`${named(h)} does not say that ${t.type} holds it`); continue; }
    if (item?.state !== "held") out.push(`${named(h)} is not held`);
    for (const f of h.fields) if (!item?.fields.includes(`${t.type}.${f}`)) out.push(`${named(h)} does not name ${f}`);
  }
  return out;
};

if (process.argv.includes("--accept")) {
  const only = process.argv[process.argv.indexOf("--accept") + 1];
  const asked = ASKED_FOR.filter((t) => only === undefined || t.type === only);
  if (asked.length === 0) { console.log(`FAIL  no specification of ${only ?? "any type"}`); process.exit(1); }
  let red = 0;
  for (const t of asked) {
    const why = lacks(t);
    if (why.length) red++;
    console.log(`${why.length ? "FAIL" : "pass"}  ${t.type} is written as specified${why.length ? `: ${why.join("; ")}` : ""}`);
  }
  console.log(`${asked.length - red} of ${asked.length} record types are written as specified`);
  process.exit(red ? 1 : 0);
}

const bad: string[] = [];

// 1. Every content that waits for a type is placed once.
const placed = [...ASKED_FOR.flatMap((t) => t.holds), ...MOVED, ...[...REFUSED, ...OWNED_ELSEWHERE, ...CHOICES].flatMap((x) => x.contents)].map(named);
const waiting = register.rows.flatMap((r) => r.contents.flatMap((i, at) => i.fix === "add-field" && !i.holder ? [`${r.activity} content ${at}`] : []));
for (const w of waiting) if (!placed.includes(w)) bad.push(`${w} waits for a type, and nothing says which`);
for (const p of new Set(placed)) {
  if (placed.filter((x) => x === p).length > 1) bad.push(`${p} is placed twice`);
  if (!waiting.includes(p) && !ASKED_FOR.some((t) => WRITTEN.includes(t.type) && t.holds.some((h) => named(h) === p))) bad.push(`${p} waits for no type`);
}

// 2. Each type states a fact, and its fields hold together.
const ids = [...ASKED_FOR, ...REFUSED, ...OWNED_ELSEWHERE].map((t) => t.type);
for (const id of new Set(ids)) if (ids.filter((x) => x === id).length > 1) bad.push(`${id} is listed twice`);
for (const t of ASKED_FOR) {
  const at = (words: string): void => { bad.push(`${t.type}: ${words}`); };
  if (types.has(t.type) && !WRITTEN.includes(t.type)) at("it is a record type already");
  if (t.holds.length === 0) at("no content of the register waits for it");
  for (const f of ["id", "venture", "status", "updated"]) if (f in t.fields) at(`every record has ${f}, so it is not stated here`);
  for (const f of Object.keys(t.fields)) if (!isFieldPath(f)) at(`${f} is not a field path`);
  for (const f of Object.keys(t.computed)) if (f in t.fields) at(`${f} is worked out, so it is not stored`);
  const tops = new Set(Object.keys(t.fields).map((f) => f.split(/[.[]/)[0]));
  for (const r of t.required) if (!tops.has(r)) at(`it requires ${r}, which it does not define`);
  for (const r of t.required_inside ?? []) if (!(r in t.fields) || !r.includes(".")) at(`it requires ${r} inside a part, which is no field of one`);
  // A part that is there and may be empty says nothing, so each one has something it can't do without.
  for (const part of new Set(Object.keys(t.fields).flatMap((f) => f.includes(".") ? [f.slice(0, f.lastIndexOf(".") + 1)] : []))) if (!t.required_inside?.some((r) => r.startsWith(part))) at(`${part.slice(0, -1)} may be there and say nothing`);
  for (const h of t.holds) for (const f of h.fields) if (!(f in t.fields)) at(`${named(h)} is held by ${f}, which is none of its fields`);
  for (const [f, [k]] of Object.entries(t.fields)) { const to = pointsAt(k); if (to !== null && !types.has(to) && !ASKED_FOR.some((x) => x.type === to)) at(`${f} points at ${to}, which is no type`); }
  for (const w of t.writers) if (!w.startsWith("8.") || !pcfElements.some((e) => e.id === w)) at(`${w} is no activity of IT`);
  for (const n of Object.keys(t.not_instead)) if (!types.has(n)) at(`it is set beside ${n}, which is no type`);
}
for (const t of OWNED_ELSEWHERE) if (types.has(t.type)) bad.push(`${t.type} exists now, so its contents can be bound`);

// 3. What the silent activities are to write (./what-it-writes.ts) waits for no type that was turned down.
for (const [activity, type] of WRITING.flatMap((p) => [...p.left.map((l) => [l.activity, l.type] as const), ...p.writes.flatMap((s) => (s.waits ?? []).map((w) => [s.activity, w.type] as const))]))
  if (REFUSED.some((r) => r.type === type) && !CHOICES.some((c) => c.contents.some((x) => x.activity === activity))) bad.push(`${activity} still waits for ${type}, which was turned down`);

// 4. The acceptance test takes each type written as specified, and finds each way of writing it wrong.
type Edit = (_schema: SchemaFragment) => void;
const nodeAt = (schema: SchemaFragment, path: string): { readonly holder: Record<string, SchemaFragment>; readonly name: string; readonly part: SchemaFragment } => {
  const steps = path.split(".");
  let part = schema;
  for (const s of steps.slice(0, -1)) { const next = (part["properties"] as Record<string, SchemaFragment>)[s.replace("[]", "")]!; part = s.endsWith("[]") ? next["items"] as SchemaFragment : next; }
  return { holder: part["properties"] as Record<string, SchemaFragment>, name: steps.at(-1)!, part };
};
let faults = 0;
for (const t of ASKED_FOR) {
  const rows = register.rows.map((r) => ({ ...r, contents: r.contents.map((x, at): Item => { const h = t.holds.find((y) => y.activity === r.activity && y.at === at); return !h ? x : t.writers.includes(h.activity) ? { ...x, state: "held", fix: null, fields: h.fields.map((f) => `${t.type}.${f}`) } : { ...x, state: "absent", fix: "other-record", holder: t.type, fields: [] }; }) }));
  const waits = rows.map((r) => ({ ...r, contents: r.contents.map((x, at): Item => t.holds.some((y) => y.activity === r.activity && y.at === at) ? { ...x, state: "absent", fix: "add-field", holder: null, fields: [] } : x) }));
  const right: Written = { entry: { data: t.class, function: "it", route: t.folder, refs: refsOf(t) }, schema: schemaFor(t, shapes), writers: t.writers, rows };
  const missing = lacks(t, right);
  if (missing.length) bad.push(`${t.type} written as specified is refused: ${missing.join("; ")}`);
  const wrong = (words: string, now: Partial<Written>): void => { faults++; if (!lacks(t, { ...right, ...now }).length) bad.push(`${t.type} is accepted ${words}`); };
  const altered = (words: string, edit: Edit): void => { const schema = structuredClone(right.schema); edit(schema); wrong(words, { schema }); };
  for (const [f, [k]] of Object.entries(t.fields)) {
    altered(`with ${f} of another kind`, (s) => { const { holder, name } = nodeAt(s, f); holder[name] = k === "number" ? { type: "string" } : { type: "number", minimum: 0 }; });
    altered(`with ${f} open to anything`, (s) => { const { holder, name } = nodeAt(s, f); holder[name] = {}; });
    altered(`without ${f}`, (s) => { const { holder, name, part } = nodeAt(s, f); delete holder[name]; if (Array.isArray(part["required"])) part["required"] = part["required"].filter((r) => r !== name); });
    if (typeof k !== "string" && "one_of" in k) {
      altered(`with a word of ${f} left out`, (s) => { const { holder, name } = nodeAt(s, f); holder[name] = { ...holder[name], enum: k.one_of.slice(0, -1) }; });
      altered(`with one more word for ${f}`, (s) => { const { holder, name } = nodeAt(s, f); holder[name] = { ...holder[name], enum: [...k.one_of, "test-word"] }; });
    }
  }
  for (const r of [...t.required, ...t.required_inside ?? []]) altered(`with ${r} no longer required`, (s) => { const { part, name } = nodeAt(s, r); part["required"] = (part["required"] as string[]).filter((x) => x !== name); });
  altered("with one more field required", (s) => { s["required"] = [...s["required"] as string[], "updated"]; });
  altered("with a field nobody asked for", (s) => { (s["properties"] as Record<string, SchemaFragment>)["test_field"] = { type: "string" }; });
  altered("open to any field", (s) => { s["additionalProperties"] = true; });
  if (t.lifecycle) altered("with no lifecycle", (s) => { delete s["transitions"]; });
  else altered("with a state it has no use for", (s) => { (s["properties"] as Record<string, SchemaFragment>)["status"] = { enum: ["draft"] }; });
  for (const r of refsOf(t)) wrong(`with no pointer from ${r.field}`, { entry: { ...right.entry, refs: refsOf(t).filter((x) => x.field !== r.field) } });
  for (const r of refsOf(t)) wrong(`with ${r.field} pointing at another type`, { entry: { ...right.entry, refs: refsOf(t).map((x) => x.field === r.field ? { ...x, to: "request" } : x) } });
  wrong("in another class", { entry: { ...right.entry, data: t.class === "master" ? "transactional" : "master" } });
  wrong("as another function's", { entry: { ...right.entry, function: "finance" } });
  wrong("in another folder", { entry: { ...right.entry, route: "it/test-folder" } });
  for (const w of t.writers) wrong(`though ${w} does not write it`, { writers: t.writers.filter((x) => x !== w) });
  wrong("while its contents still wait", { rows: waits });
}

// 5. What is written is said to be written, and stays so.
const passing = ASKED_FOR.filter((t) => lacks(t).length === 0).map((t) => t.type);
for (const t of passing) if (!WRITTEN.includes(t)) bad.push(`${t} is written, so add it to WRITTEN`);
for (const t of WRITTEN) if (!passing.includes(t)) bad.push(`${t} is in WRITTEN and is no longer as specified`);

for (const b of bad) console.log(`FAIL  ${b}`);
const count = (list: readonly { readonly contents: readonly unknown[] }[]): number => list.reduce((n, x) => n + x.contents.length, 0);
console.log(`${bad.length ? "FAIL" : "pass"}  ${waiting.length} contents wait for a record type: ${ASKED_FOR.reduce((n, t) => n + t.holds.length, 0)} for ${ASKED_FOR.length} types IT asks for, ${count(REFUSED) + MOVED.length} go to types that exist, ${count(CHOICES)} rest on ${CHOICES.length} choices and ${count(OWNED_ELSEWHERE)} on ${OWNED_ELSEWHERE.length} types of others; ${passing.length} of the ${ASKED_FOR.length} are written`);
console.log(`      written as specified, each of the ${ASKED_FOR.length} is taken; written wrong in ${faults} ways, one at a time, ${bad.some((b) => b.includes(" is accepted ")) ? "not every one" : "every one"} is refused`);
if (bad.length) process.exitCode = 1;
