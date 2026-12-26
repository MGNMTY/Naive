// The record types IT asks for (./record-types-asked-for/), as acceptance tests.
//   node packages/naive/src/functions/it/record-types-asked-for-test.ts                    the specifications hold together
//   node packages/naive/src/functions/it/record-types-asked-for-test.ts --accept [job-run]  what has to be true once a type is written
//
// The second run fails today, because no type is written: a person agrees the specification first. Every value here is a
// test value.
import { readFileSync } from "node:fs";
import type { Item, Register } from "../../checks/check-document-contents.ts";
import { isFieldPath, parseFieldPath, schemaHasPath } from "../../core/field-path.ts";
import { schemaOf, validate } from "../../engine/generators/generate.ts";
import { readDataModel } from "../../records/index.ts";
import { pcfElements } from "../metamodel/pcf-elements.ts";
import { ASKED_FOR, CHOICES, MOVED, OWNED_ELSEWHERE, REFUSED } from "./record-types-asked-for/index.ts";
import { WRITING } from "./what-it-writes.ts";
import type { AskedFor, Content, Kind } from "./record-types-asked-for/shape.ts";

/** The types written to their specification so far. One is added when its acceptance test passes, and none is taken out. */
const WRITTEN: readonly string[] = [];

const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const itemOf = (c: Content): Item | undefined => register.rows.find((r) => r.activity === c.activity)?.contents[c.at];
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
  for (const [path, [kind]] of Object.entries(t.fields)) {
    const { without } = change;
    if (without !== undefined && (path === without || path.startsWith(`${without}[]`) || path.startsWith(`${without}.`))) continue;
    put(out, path, change.set?.[0] === path ? change.set[1] : sample(kind));
  }
  return out;
};

/** What is not yet so of a type that is written, one sentence each. */
const lacks = (t: AskedFor): readonly string[] => {
  const type = types.get(t.type), out: string[] = [];
  if (!type) return ["it is not a record type yet"];
  if (type.data !== t.class) out.push(`it is ${type.data} and not ${t.class}`);
  if (type.function !== "it") out.push("it does not belong to IT");
  const declared = (type.refs ?? []).map((r) => `${r.field.replace(/\[\]$/, "")} ${r.to}`);
  for (const [f, [k]] of Object.entries(t.fields)) { const to = pointsAt(k); if (to !== null && !declared.includes(`${f} ${to}`)) out.push(`${f} is not declared to point at a ${to}`); }
  const schema = schemaOf(t.type);
  for (const f of Object.keys(t.fields)) if (!schemaHasPath(schema, parseFieldPath(f)!)) out.push(`its schema has no ${f}`);
  for (const f of Object.keys(t.computed)) if (isFieldPath(f) && schemaHasPath(schema, parseFieldPath(f)!)) out.push(`${f} is stored, and it is worked out`);
  const whole = validate(t.type, recordOf(t));
  if (whole.errors.length) out.push(`a whole record is refused: ${JSON.stringify(whole.errors)}`);
  for (const r of t.required) if (validate(t.type, recordOf(t, { without: r })).ok) out.push(`a record with no ${r} is taken`);
  for (const [f, [k]] of Object.entries(t.fields)) {
    if (typeof k !== "string" && "one_of" in k && validate(t.type, recordOf(t, { set: [f, "test-of-no-such-word"] })).ok) out.push(`${f} takes a word that is not in its list`);
    if (k === "day" && validate(t.type, recordOf(t, { set: [f, "last week"] })).ok) out.push(`${f} takes what is not a day`);
  }
  for (const w of t.writers) {
    const e = pcfElements.find((x) => x.id === w), outputs = e && "value" in e.outputs ? e.outputs.value ?? [] : [];
    if (!outputs.some((o) => "record" in o && (o.record as { readonly id: string }).id === t.type && !("owed" in o.record))) out.push(`${w} does not name it among its outputs`);
  }
  for (const h of t.holds) {
    const item = itemOf(h);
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
  for (const h of t.holds) for (const f of h.fields) if (!(f in t.fields)) at(`${named(h)} is held by ${f}, which is none of its fields`);
  for (const [f, [k]] of Object.entries(t.fields)) { const to = pointsAt(k); if (to !== null && !types.has(to) && !ASKED_FOR.some((x) => x.type === to)) at(`${f} points at ${to}, which is no type`); }
  for (const w of t.writers) if (!w.startsWith("8.") || !pcfElements.some((e) => e.id === w)) at(`${w} is no activity of IT`);
  for (const n of Object.keys(t.not_instead)) if (!types.has(n)) at(`it is set beside ${n}, which is no type`);
}
for (const t of OWNED_ELSEWHERE) if (types.has(t.type)) bad.push(`${t.type} exists now, so its contents can be bound`);

// 3. What the silent activities are to write (./what-it-writes.ts) waits for no type that was turned down.
for (const [activity, type] of WRITING.flatMap((p) => [...p.left.map((l) => [l.activity, l.type] as const), ...p.writes.flatMap((s) => (s.waits ?? []).map((w) => [s.activity, w.type] as const))]))
  if (REFUSED.some((r) => r.type === type) && !CHOICES.some((c) => c.contents.some((x) => x.activity === activity))) bad.push(`${activity} still waits for ${type}, which was turned down`);

// 4. What is written is said to be written, and stays so.
const passing = ASKED_FOR.filter((t) => lacks(t).length === 0).map((t) => t.type);
for (const t of passing) if (!WRITTEN.includes(t)) bad.push(`${t} is written, so add it to WRITTEN`);
for (const t of WRITTEN) if (!passing.includes(t)) bad.push(`${t} is in WRITTEN and is no longer as specified`);

for (const b of bad) console.log(`FAIL  ${b}`);
const count = (list: readonly { readonly contents: readonly unknown[] }[]): number => list.reduce((n, x) => n + x.contents.length, 0);
console.log(`${bad.length ? "FAIL" : "pass"}  ${waiting.length} contents wait for a record type: ${ASKED_FOR.reduce((n, t) => n + t.holds.length, 0)} for ${ASKED_FOR.length} types IT asks for, ${count(REFUSED) + MOVED.length} go to types that exist, ${count(CHOICES)} rest on ${CHOICES.length} choices and ${count(OWNED_ELSEWHERE)} on ${OWNED_ELSEWHERE.length} types of others; ${passing.length} of the ${ASKED_FOR.length} are written`);
if (bad.length) process.exitCode = 1;
