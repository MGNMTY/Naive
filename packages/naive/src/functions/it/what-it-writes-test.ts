// What each IT activity that writes no record today is to write, and whether it does yet.
//   node packages/naive/src/functions/it/what-it-writes-test.ts                    the specifications hold together, and none is built unsaid
//   node packages/naive/src/functions/it/what-it-writes-test.ts --accept [8.3.1.8]  the acceptance tests, which fail until the activity is built
//
// An acceptance test has two halves. ./accept-writing.ts reads the activity's declarations, guard and check. ./run-writing-for-tests.ts
// runs its tasks and reads the records they leave. The first run here proves the first half: an activity built from its own
// specification is accepted, and refused once any one part is taken out. ./run-writing-test.ts proves the second half.
import { readFileSync } from "node:fs";
import { definesPath, type Register, splitField } from "../../checks/check-document-contents.ts";
import type { ElementId } from "../../core/element-id.ts";
import { type Activity, unchecked, unwritten } from "../../engine/program/program.ts";
import { readDataModel, readSchema } from "../../records/index.ts";
import type { Element } from "../metamodel/element.ts";
import { pcfElements } from "../metamodel/pcf-elements.ts";
import { filled, inputWrong, lacks } from "./accept-writing.ts";
import { builtFrom, elementFor } from "./built-to-writing-for-tests.ts";
import { programs } from "./programs.ts";
import { BUILT, WRITTEN } from "./built.ts";
import { wrongsOf } from "./run-writing-for-tests.ts";
import { sampleOf, stepsIn } from "./samples.ts";
import { WRITING } from "./what-it-writes.ts";
import { A_PERSON, THE_CLOCK, THE_RUN, type Writing } from "./writing.ts";

const specs = WRITING.flatMap((p) => p.writes), leftOut = WRITING.flatMap((p) => p.left);
const elements = new Map(pcfElements.map((e) => [e.id as string, e] as const));
const programOf = new Map(programs.flatMap((p) => Object.entries(p.activities)));
/** What an activity as it ships still lacks. Its tasks are run once its declarations, guard and check are right. */
const stillLacks = async (s: Writing): Promise<readonly string[]> => {
  const e = elements.get(s.activity), a = programOf.get(s.activity);
  if (!e || !a) return [`${s.activity} has no ${e ? "program" : "element"}`];
  const declared = lacks(s, e, a);
  return declared.length ? declared : wrongsOf(s, a);
};

if (process.argv.includes("--accept")) {
  const only = process.argv[process.argv.indexOf("--accept") + 1];
  const asked = specs.filter((s) => only === undefined || s.activity === only);
  if (asked.length === 0) { console.log(`FAIL  no specification of ${only ?? "any activity"}`); process.exit(1); }
  let red = 0;
  for (const s of asked) {
    const why = await stillLacks(s);
    if (why.length) red++;
    console.log(`${why.length ? "FAIL" : "pass"}  ${s.activity} writes what its specification says${why.length ? `: ${why.join("; ")}` : ""}`);
  }
  console.log(`${asked.length - red} of ${asked.length} activities write what their specification says`);
  process.exit(red ? 1 : 0);
}

const bad: string[] = [];
const types = new Map(readDataModel().records.map((r) => [r.id, r] as const));

// 1. Every activity of the register that writes no record is specified or left out with a reason, once.
const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
// A type agreed with these specifications gives an activity something to write, and what is said here is owed all the same.
const silent = register.rows.filter((r) => r.writes.every((w) => WRITTEN.includes(w))).map((r) => r.activity);
const said = [...specs.map((s) => s.activity as string), ...leftOut.map((l) => l.activity as string)];
for (const a of silent) if (!said.includes(a) && !BUILT.some((b) => b === a)) bad.push(`${a} writes no record, and nothing says what it is to write or why it is left out`);
for (const a of new Set(said)) {
  if (said.filter((x) => x === a).length > 1) bad.push(`${a} is stated twice`);
  if (!silent.includes(a) && !BUILT.some((b) => b === a)) bad.push(`${a} writes a record already`);
}
for (const l of leftOut) {
  if (l.because === "no record type yet" && !l.type) bad.push(`${l.activity} is left out for a record type it does not name`);
  if (l.type && types.has(l.type) && !WRITTEN.includes(l.type)) bad.push(`${l.activity} is left out for want of ${l.type}, which exists`);
}

// 2. Every type and field named is real, and every value says where it comes from.
for (const s of specs) {
  const at = (words: string): void => { bad.push(`${s.activity}: ${words}`); };
  const read = new Set(s.inputs.map((i) => i.record.id));
  if (read.size !== s.inputs.length) at("one input is stated twice");
  if (new Set(s.writes.map((w) => w.record.id)).size !== s.writes.length) at("one record type is written twice; one entry says how many records there are");
  for (const u of s.unread ?? []) if (read.has(u.record.id)) at(`${u.record.id} is an input, and it is said that no program can read it`);
  for (const i of s.inputs) {
    for (const f of i.enough.fields) if (!definesPath(i.record.id, f)) at(`${i.record.id}.${f} is not a field`);
    for (const f of Object.keys(i.calls ?? {})) if (!definesPath(i.record.id, f)) at(`${i.record.id}.${f} is not a field`);
    const wrong = inputWrong(i);
    if (wrong.length) at(`no ${i.record.id} can be made with those fields: ${wrong.join("; ")}`);
  }
  if (s.writes.every((w) => w.onlyIf !== undefined)) at("everything it writes is owed only sometimes, so it could end with nothing to show");
  for (const w of s.writes) {
    if (w.change && w.act !== "ask") at(`only an ask says that it is for a change to a ${w.record.id}`);
    if (w.change && !s.inputs.some((i) => i.record.id === w.record.id)) at(`it asks for a change to a ${w.record.id} it does not read`);
    const owner = types.get(w.record.id);
    if (owner?.data === "derived") at(`${w.record.id} is worked out from other records and never written`);
    if (owner?.writer === "function" && owner.function !== "it" && w.act !== "ask") at(`only ${owner.function} writes a ${w.record.id}, so it is asked for`);
    if (w.act === "ask" && (owner?.function ?? "it") === "it") at(`${w.record.id} is not another function's, so it is written and not asked for`);
    if (w.act === "modify") {
      const before = s.inputs.find((i) => i.record.id === w.record.id);
      if (!before) at(`it changes a ${w.record.id} it does not read`);
      else if (Object.keys(w.fields).every((f) => before.enough.fields.includes(f))) at(`every field it changes on ${w.record.id} has to be filled before it begins`);
    }
    for (const l of w.later ?? []) if (!Object.keys(w.fields).some((f) => stepsIn(f)[0] === l)) at(`${w.record.id}.${l} follows later, and it is none of the fields it writes`);
    if (Object.keys(w.fields).length === 0) at(`it names no field of ${w.record.id}`);
    for (const [f, rule] of Object.entries(w.fields)) {
      if (!definesPath(w.record.id, f)) at(`${w.record.id}.${f} is not a field`);
      for (const from of rule.from) {
        if ([A_PERSON, THE_CLOCK, THE_RUN].includes(from)) continue;
        const source = splitField(from);
        if (!source || !(read.has(source.type) || s.unread?.some((u) => u.record.id === source.type))) at(`${w.record.id}.${f} comes from ${from}, which is none of its inputs`);
        else if (!definesPath(source.type, source.path)) at(`${from} is not a field`);
      }
    }
    const needed = w.act === "modify" || w.change ? [] : (readSchema(owner?.schema?.replace(/^.*\//, "") ?? w.record.id) as { readonly required?: readonly string[] }).required ?? [];
    for (const f of needed) if (f !== "id" && f !== "venture" && f !== "$schema" && !Object.keys(w.fields).some((k) => k.split(/[.[]/)[0] === f)) at(`${w.record.id} can't be made without ${f}, and nothing says where it comes from`);
    const made = sampleOf(w.record, Object.keys(w.fields));
    if (made.wrong.length) at(`no ${w.record.id} can be made with those fields: ${made.wrong.join("; ")}`);
    for (const f of Object.keys(w.fields)) if (!filled(made.value, f)) at(`the sample ${w.record.id} has nothing at ${f}`);
  }
}

// 3. Each acceptance test can be passed, and refuses the same activity with any one part taken out.
if (bad.length === 0) for (const s of specs) {
  const e = elementFor(s), a = builtFrom(s), whole = lacks(s, e, a);
  if (whole.length) bad.push(`${s.activity}: an activity built to the letter is refused: ${whole.join("; ")}`);
  const without: readonly (readonly [string, Element, Activity])[] = [
    ["an activity with no entry guard", e, { ...a, entry: unwritten }],
    ["an activity with no exit check", e, { ...a, exit: unchecked }],
    ["an activity that names no output", { ...e, outputs: [] }, a],
    ["an activity with no task", e, { ...a, tasks: {} }],
    ["an exit check that passes anything", e, { ...a, exit: { ...a.exit, check: () => ({ ok: true, why: "anything passes" }) } }],
    ...(s.inputs.some((i) => i.missing.does !== "go on") ? [["an entry guard that always holds", e, { ...a, entry: { ...a.entry, holds: () => true } }] as const] : []),
  ];
  for (const [words, element, activity] of without) if (lacks(s, element, activity).length === 0) bad.push(`${s.activity}: ${words} is accepted`);
}

// 4. What is built is said to be built, and stays so.
const passing: ElementId[] = [];
for (const s of specs) if ((await stillLacks(s)).length === 0) passing.push(s.activity);
for (const a of passing) if (!BUILT.includes(a)) bad.push(`${a} is built, so add it to BUILT`);
for (const a of BUILT) if (!passing.includes(a)) bad.push(`${a} is in BUILT and no longer writes what its specification says`);

for (const b of bad) console.log(`FAIL  ${b}`);
const acts = specs.flatMap((s) => s.writes);
console.log(`${bad.length ? "FAIL" : "pass"}  ${silent.length} IT activities write no record: ${specs.length} are specified and ${leftOut.length} left out with a reason; ${passing.length} of the ${specs.length} are built`);
console.log(`      ${acts.filter((w) => w.act !== "ask").length} records to write and ${acts.filter((w) => w.act === "ask").length} to ask another function for, over ${new Set(acts.map((w) => w.record.id)).size} record types`);
if (bad.length) process.exitCode = 1;
