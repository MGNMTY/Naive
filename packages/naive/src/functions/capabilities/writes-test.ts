// Every activity of this function that writes no record has a specification a person can agree, and each one is sound.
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
import { validateValue } from "../../records/validate.ts";
import type { Answer, From, Specification } from "./specified.ts";
import { unspecified, writes } from "./writes.ts";
import { built, heldTo, schemaOf, whole, type Written } from "./writes-held.ts";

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
const silent = register.rows.filter((r) => r.writes.length === 0);
const rows = new Map(silent.map((r) => [r.activity, r] as const));
const reach = functionAgent("capabilities").writes.map((w) => w.replace(/\/\*$/, ""));
const mayWrite = (place: string) => reach.some((r) => place === r || place.startsWith(`${r}/`) || r.startsWith(`${place}/`));

if (!only.length) {
  const named = [...Object.keys(writes), ...unspecified.map((u) => u.activity)];
  ok("every silent activity is specified, or named with the reason it is not", silent.filter((r) => !named.includes(r.activity)).map((r) => `${r.activity} is neither`));
  ok("nothing else is specified, and nothing twice", named.filter((a, at) => !rows.has(a) || named.indexOf(a) !== at));
}

if (!only.length) {
  const made = Object.entries(writes).flatMap(([id, s]) => s.writes.filter((w) => w.act === "create" && w.example["id"] !== undefined).map((w) => ({ id, what: `${w.record.id} ${String(w.example["id"])}` })));
  ok("no two activities create one record", made.filter((m) => made.some((o) => o.id < m.id && o.what === m.what)).map((m) => `${m.id} creates ${m.what} a second time`));
}

const isWait = (a: Answer) => "wait" in a || "ask" in a;
const saysOf = (a: Answer): string => Object.values(a).join("");
const drawn = (f: From): readonly string[] => ("copied" in f ? [f.copied] : "computed" in f ? f.computed : "written" in f ? f.written : []);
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
      const holder = item?.holder ?? null;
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
