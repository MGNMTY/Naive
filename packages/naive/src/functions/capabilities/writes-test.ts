// Every activity of this function that wrote no record before EE-679 has a specification, and each one is sound.
//   node packages/naive/src/functions/capabilities/writes-test.ts [<element id>...]
//
// A specification is sound when its records are ones this function may write, its fields exist, its example fits the
// schema, everything it draws on is something it reads, and it accounts for every content of the activity's row in
// document-contents.json. It must also be one an activity can meet: the smallest activity made from it holds, and
// stops holding when any one part is taken out. Whether a person agrees it is not for a test to say.

import { readFileSync } from "node:fs";
import type { Item } from "../../checks/check-document-contents.ts";
import { definesPath, splitField } from "../../checks/check-document-contents.ts";
import { functionAgent } from "../../engine/agents/function-spec.ts";
import { placeOf } from "../../engine/program/acts.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { validateValue } from "../../records/validate.ts";
import type { Answer, From, Specification, Write } from "./specified.ts";
import { unspecified, writes } from "./writes.ts";
import { built, heldTo, schemaOf, whole, type Written } from "./writes-held.ts";
import { casesOf, same, type Case } from "./writes-run-for-tests.ts";

const only = process.argv.slice(2);
let pass = 0, fail = 0;
const ok = (what: string, wrong: readonly string[]) => {
  if (!wrong.length) { pass++; return; }
  fail++;
  console.log(`not ok - ${what}`);
  for (const w of wrong) console.log(`  ${w}`);
};

type Row = { readonly activity: string; readonly writes: readonly string[]; readonly contents: readonly Item[] };
const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as { readonly rows: readonly Row[] };
const rows = new Map(register.rows.map((r) => [r.activity, r] as const));
/** The activities and processes that wrote no record before EE-679. The list is fixed, because their rows name records now. */
const SILENT = `
  13.1.1.1 13.1.1.4 13.1.4.1 13.1.5.1 13.1.5.2 13.1.5.3 13.2.1.1 13.2.1.2 13.2.2.4 13.2.3.2
  13.2.3.5 13.3.1.1 13.3.1.2 13.3.1.4 13.3.1.5 13.3.2.1 13.3.2.2 13.3.4.1 13.3.4.2 13.3.4.3
  13.3.4.4 13.3.4.5 13.3.4.6 13.4.1.2 13.4.1.3 13.4.1.4 13.4.1.5 13.4.1.6 13.4.1.7 13.4.1.8
  13.4.1.9 13.4.1.11 13.4.1.12 13.4.1.13 13.4.1.14 13.4.2.1 13.4.2.2 13.4.2.3 13.4.2.4 13.4.2.5
  13.4.2.6 13.4.2.8 13.4.2.9 13.4.3.1 13.4.3.2 13.4.3.3 13.4.3.4 13.4.3.5 13.4.4.1 13.4.4.2
  13.4.4.3 13.5.1.1 13.5.1.2 13.5.1.3 13.5.1.4 13.5.1.5 13.5.1.6 13.5.1.7 13.5.1.8 13.5.2.1
  13.5.2.2 13.5.2.3 13.5.3.1 13.5.3.2 13.5.3.3 13.5.3.4 13.5.4.1 13.5.4.2 13.5.4.3 13.6.1.1
  13.6.1.2 13.6.1.3 13.6.1.4 13.6.1.5 13.6.1.6 13.6.1.8 13.6.2.1 13.6.2.3 13.6.3.1 13.6.3.2
  13.6.4.3 13.6.4.4 13.6.4.5 13.6.4.6 13.7.2.2 13.7.2.5 13.7.3.5 13.7.3.6 13.7.3.7 13.7.3.8
  13.8.1 13.8.2 13.8.3 13.8.4 13.8.5 13.8.6 13.8.7 13.8.8 13.8.9 13.8.10
  13.8.11 13.9.1.1 13.9.1.2 13.9.2.1 13.9.2.2 13.9.2.3 13.9.2.4 13.9.3.1 13.9.3.3 13.9.3.4
  13.9.3.5 13.9.3.6 13.10.1.1 13.10.1.2 13.10.1.3 13.10.1.5 13.10.2.1 13.10.2.2 13.10.2.3
`.trim().split(/\s+/);
const silent = [...new Set([...SILENT, ...register.rows.filter((r) => r.writes.length === 0).map((r) => r.activity)])];
const reach = functionAgent("capabilities").writes.map((w) => w.replace(/\/\*$/, ""));
const mayWrite = (place: string) => reach.some((r) => place === r || place.startsWith(`${r}/`) || r.startsWith(`${place}/`));

if (!only.length) {
  const named = [...Object.keys(writes), ...unspecified.map((u) => u.activity)];
  ok("every silent activity is specified, or named with the reason it is not", silent.filter((a) => !named.includes(a)).map((a) => `${a} is neither`));
  ok("nothing else is specified, and nothing twice", named.filter((a, at) => !rows.has(a) || named.indexOf(a) !== at));
}

if (!only.length) {
  const made = Object.entries(writes).flatMap(([id, s]) => s.writes.filter((w) => w.act === "create" && w.example["id"] !== undefined).map((w) => ({ id, w, what: `${w.record.id} ${String(w.example["id"])}` })));
  // Two activities may raise one request, when both want the same thing: whichever comes first raises it, so the words have to be the same too.
  const oneAsk = (a: Write, b: Write): boolean => a.record.id === "request" && b.record.id === "request" && same(a.fields["about"], b.fields["about"]) && a.example["about"] === b.example["about"];
  ok("no two activities create one record, unless both ask for the same thing", made.filter((m) => made.some((o) => o.id < m.id && o.what === m.what && !oneAsk(o.w, m.w))).map((m) => `${m.id} creates ${m.what} a second time`));
}

const isWait = (a: Answer) => "wait" in a || "ask" in a;
const saysOf = (a: Answer): string => Object.values(a).join("");
const drawn = (f: From): readonly string[] => ("copied" in f ? [f.copied] : "computed" in f ? f.computed : "written" in f ? f.written : []);
type Values = Readonly<Record<string, unknown>>;
/** Every single value at a path of a record, or of all of it. */
const valuesAt = (v: unknown, path: readonly string[]): readonly unknown[] => {
  if (Array.isArray(v)) return v.flatMap((x) => valuesAt(x, path));
  const [head, ...rest] = path;
  if (v === null || typeof v !== "object") return head === undefined && v !== undefined ? [v] : [];
  return head === undefined ? Object.values(v).flatMap((x) => valuesAt(x, [])) : valuesAt((v as Values)[head.replace(/\[\]$/, "")], rest);
};
const seenIn = (c: Case, field: string): readonly unknown[] => { const at = splitField(field); return at ? [c.inputs.get(at.type), ...c.also.get(at.type) ?? []].flatMap((v) => valuesAt(v, at.path.split("."))) : []; };
/**
 * What is wrong with the runs a specification calls for, in words. What each must leave has to follow from its own inputs,
 * and between them they have to tell a build that works things out from one that always writes the same.
 */
const runsWrong = (s: Specification): readonly string[] => {
  const out: string[] = [], cases = casesOf(s), first = cases[0], goes = cases.filter((c) => c.holds === undefined && c.person === "answers");
  const kinds = new Set(s.reads.map((r) => r.record.id));
  for (const t of s.tries) for (const [type, v] of Object.entries(t.reads)) {
    if (!kinds.has(type)) out.push(`"${t.when}" changes a ${type}, which the activity does not read`);
    const read = s.reads.find((r) => r.record.id === type);
    if (v === null && read?.needed) out.push(`"${t.when}" takes away the ${type}, which the activity needs`);
  }
  for (const [at, c] of cases.entries()) {
    const twin = cases.slice(0, at).find((o) => o.day === c.day && o.person === c.person && [...c.inputs].every(([k, v]) => same(v, o.inputs.get(k)) && same(c.also.get(k) ?? [], o.also.get(k) ?? [])));
    if (twin) out.push(`"${c.when}" and "${twin.when}" are the same run`);
    for (const [type, v] of [...c.inputs, ...[...c.also].flatMap(([k, all]) => all.map((x) => [k, x] as const))]) if (v) {
      const fits = validateValue(`${schemaOf(type)}.schema.json`, v);
      if (fits.status !== 0) out.push(`"${c.when}": the ${type} could not be stored: ${fits.stdout}${fits.stderr}`.trim());
    }
  }
  const differs = [...s.reads.flatMap((r) => [r.missing, r.poor.then].flatMap((a) => ("go_on" in a ? a.leaves : []))), ...s.tries.flatMap((t) => t.leaves)];
  for (const d of differs) {
    const w = s.writes[d.write];
    if (!w) { out.push(`a run names write ${d.write}, and there are ${s.writes.length}, counted from 0`); continue; }
    if ("not_written" in d) { if (w.only_when === undefined) out.push(`a run leaves no ${w.record.id} (write ${d.write}), and nothing says when it is not due`); continue; }
    for (const f of [...Object.keys(d.is), ...(d.without ?? [])]) if (w.fields[f] === undefined) out.push(`a run gives ${w.record.id}.${f} (write ${d.write}), which the activity does not fill`);
  }
  for (const [n, w] of s.writes.entries()) {
    const type = w.record.id, name = `${type} (write ${n})`;
    if ((w.only_when === undefined) !== (w.due === undefined)) out.push(`${name} says when it is due in one place and not in the other`);
    if (w.due?.by === "person" && (!w.due.in_order || !Object.values(w.fields).some((f) => "asked" in f))) out.push(`${name} is for a person to refuse, and a person is asked nothing about it`);
    if (w.due?.by === "rule" && !(goes.some((c) => c.leaves[n]) && goes.some((c) => !c.leaves[n]))) out.push(`${name} is not due every time, and no two runs show it both written and not written`);
    for (const c of goes) {
      const v = c.leaves[n];
      if (!v) continue;
      const fits = validateValue(`${schemaOf(type)}.schema.json`, v);
      if (fits.status !== 0) out.push(`"${c.when}": the ${name} it leaves does not fit its schema: ${fits.stdout}${fits.stderr}`.trim());
      for (const [f, from] of Object.entries(w.fields)) {
        if (v[f] === undefined) continue;
        if ("copied" in from) {
          const there = seenIn(c, from.copied);
          if (!valuesAt(v[f], []).every((x) => there.includes(x))) out.push(`"${c.when}": ${name} holds ${f} ${JSON.stringify(v[f])}, copied from ${from.copied}, which is ${JSON.stringify(there)}`);
        }
        const types = [...new Set(drawn(from).map((d) => splitField(d)?.type))];
        if (c !== first && types.length && types.every((t) => t !== undefined && !c.inputs.get(t)) && first?.leaves[n] && same(v[f], first.leaves[n][f])) out.push(`"${c.when}": ${name} still holds the same ${f}, and nothing it is drawn from is there`);
        if (type === "request" && f === "basis" && Array.isArray(v[f])) for (const b of v[f] as readonly string[]) {
          const [t = "", id = ""] = b.split(/\/(.*)/s), there = [c.inputs.get(t), ...c.also.get(t) ?? []].filter((x) => x !== null && x !== undefined);
          if (!kinds.has(t)) out.push(`"${c.when}": ${name} rests on ${b}, and the activity reads no ${t}`);
          else if (!there.some((x) => (x["id"] ?? onlyIdOf(placeOf(s.reads.find((r) => r.record.id === t)!.record)) ?? t) === id)) out.push(`"${c.when}": ${name} rests on ${b}, which is not there`);
        }
      }
    }
    for (const [f, from] of Object.entries(w.fields)) if ("copied" in from || "computed" in from) {
      const values = goes.flatMap((c) => (c.leaves[n] ? [JSON.stringify(c.leaves[n][f])] : []));
      if (new Set(values).size < 2) out.push(`every run leaves the same ${f} on the ${name}, so nothing shows that it is ${"copied" in from ? "copied" : "worked out"}`);
    }
  }
  return out;
};
/** What is wrong with one specification, in words. */
const problems = (id: string, s: Specification): readonly string[] => {
  const out: string[] = [];
  const contents = rows.get(id)?.contents ?? [];
  const read = new Set(s.reads.map((r) => r.record.id));
  if (read.size !== s.reads.length) out.push("it reads one record type twice");
  if (/\u2014|\bnaive\b/i.test(JSON.stringify(s, (k, v: unknown) => (k === "record" ? undefined : v)))) out.push("it holds a long dash, or names the product");
  for (const w of s.writes) {
    const type = w.record.id;
    if (!mayWrite(placeOf(w.record))) out.push(`this function does not write ${type}: ask its owner with a request`);
    const fits = validateValue(`${schemaOf(type)}.schema.json`, whole(s, w));
    if (fits.status !== 0) out.push(`the example ${type} does not fit its schema: ${fits.stdout}${fits.stderr}`.trim());
    for (const [f, from] of Object.entries(w.fields)) {
      if (!definesPath(type, f)) out.push(`${type} has no field ${f}`);
      if (w.example[f] === undefined) out.push(`the example ${type} has no ${f}`);
      for (const d of drawn(from)) {
        const at = splitField(d);
        if (!at || !definesPath(at.type, at.path)) out.push(`${type}.${f} is drawn from ${d}, which no schema defines`);
        else if (!read.has(at.type)) out.push(`${type}.${f} is drawn from ${d}, and the activity does not read a ${at.type}`);
      }
    }
    const missing = Object.keys(w.example).filter((k) => w.act === "create" && w.fields[k] === undefined && !["venture", "updated"].includes(k));
    if (missing.length) out.push(`the example ${type} holds ${missing.join(", ")}, and nothing says where it comes from`);
    if (w.act === "modify") {
      if (!read.has(type)) out.push(`it changes a ${type} and does not read one`);
      const extra = Object.keys(w.example).filter((k) => w.fields[k] === undefined);
      if (extra.length) out.push(`it changes a ${type} and also shows ${extra.join(", ")}, which it does not change`);
    }
    if (w.only_when !== undefined && s.writes.every((x) => x.only_when !== undefined)) out.push("nothing it writes is due every time");
    for (const n of w.closes) {
      const item = contents[n - 1];
      const held = item?.state === "held" ? item.fields.map((f) => splitField(f)?.type) : [];
      const holder = held.includes(type) ? type : item?.holder ?? held[0] ?? null;
      const by = type === "request" ? w.example["wants"] : type;
      if (!item) out.push(`it closes content ${n}, and the row has ${contents.length}`);
      else if (holder !== by && holder !== type) out.push(`content ${n}, "${item.item}", is held by ${holder ?? "a type that does not exist yet"}, not ${String(by)}`);
      else if (item.fix === "add-field") out.push(`content ${n}, "${item.item}", waits for a field ${holder} does not have`);
    }
  }
  for (const r of s.reads) {
    const type = r.record.id;
    placeOf(r.record);
    if (r.needed !== isWait(r.missing)) out.push(r.needed ? `it needs ${type} and goes on without it` : `it can do without ${type} and waits for it`);
    for (const f of [...Object.keys(r.good), ...Object.keys(r.poor.like)]) if (!definesPath(type, f)) out.push(`${type} has no field ${f}`);
    for (const [how, over] of [["good", r.good], ["not good enough", { ...r.good, ...r.poor.like }]] as const) {
      const fits = validateValue(`${schemaOf(type)}.schema.json`, over);
      if (fits.status !== 0) out.push(`the ${type} that is ${how} could not be stored: ${fits.stdout}${fits.stderr}`.trim());
    }
    if (!Object.keys(r.poor.like).length) out.push(`${type} says when it is not good enough and shows no such record`);
    for (const f of Object.keys(r.poor.like)) if (r.good[f] === undefined) out.push(`${type}.${f} is shown not good enough and never shown good`);
    if (Object.entries(r.poor.like).every(([k, v]) => JSON.stringify(v) === JSON.stringify(r.good[k]))) out.push(`the ${type} that is not good enough is the same as the good one`);
    for (const a of [r.missing, r.poor.then, r.changed, r.taken_back]) if (saysOf(a).length < 12) out.push(`${type} has an answer with no words`);
  }
  out.push(...new Set(runsWrong(s)));
  const all = [...s.writes.flatMap((w) => w.closes), ...s.left.flatMap((l) => l.contents)].toSorted((a, b) => a - b);
  const want = contents.map((_, at) => at + 1);
  if (JSON.stringify(all) !== JSON.stringify(want)) out.push(`it accounts for contents ${all.join(", ")}, and the row has 1 to ${want.length}, each once`);
  return out;
};

for (const [id, s] of Object.entries(writes)) {
  if (only.length && !only.includes(id)) continue;
  const wrong = problems(id, s);
  ok(`${id} is sound`, wrong);
  if (wrong.length) continue;
  const best = built(s);
  ok(`${id} can be met by an activity made from it`, heldTo(id, s, best));
  const { activity } = best;
  const broken: readonly (readonly [string, Written])[] = activity === undefined ? [] : [
    ["opens on anything", { ...best, activity: { ...activity, entry: { ...activity.entry, holds: () => true } } }],
    ["never opens", { ...best, activity: { ...activity, entry: { ...activity.entry, holds: () => false } } }],
    ["passes on anything", { ...best, activity: { ...activity, exit: { ...activity.exit, check: () => ({ ok: true, why: "" }) } } }],
    ["writes nothing", { ...best, places: [] }],
    ["does not say what it leaves", { ...best, outputs: [] }],
  ];
  const stops = s.reads.some((r) => r.needed || isWait(r.poor.then));
  ok(`${id} is not met by an activity that is wrong in one way`, broken.filter(([how, w]) => (how !== "opens on anything" || stops) && heldTo(id, s, w).length === 0).map(([how]) => `one that ${how} is let through`));
}

console.log(`${Object.keys(writes).length} specified, ${unspecified.length} not: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
