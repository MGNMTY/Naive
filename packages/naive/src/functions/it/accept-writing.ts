// What an activity's declarations, entry guard and exit check still lack against its specification (./writing.ts). It runs
// the guard and the check over records made for the case: the entry has to refuse each input the specification says to
// wait for, and the exit has to refuse a record with any specified field left out. It runs no task, so it can't tell
// what the activity writes: ./run-writing-for-tests.ts does that, and an activity has to pass both.
import { valueOf, type Element } from "../metamodel/element.ts";
import { valuesAt } from "../../core/field-path.ts";
import { placeOf } from "../../engine/program/acts.ts";
import type { Activity, Facts, Rec, Task } from "../../engine/program/program.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { requestIdFor } from "../../engine/program/request-id.ts";
import type { Json } from "../../records/validate.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { sampleOf, stepsIn, without, wrongWith } from "./samples.ts";
import type { InputRule, Write, Writing } from "./writing.ts";

const cut = (r: Rec, path: string): Rec => ({ ...r, value: without(r.value, stepsIn(path)) as Rec["value"] });

/** Whether a record is filled at a path: something is there, and it is not empty. */
export const filled = (value: unknown, path: string): boolean =>
  valuesAt(value, path).some((v) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0));

/** The record a write leaves in the business's folder: the record itself, or the request that asks another function for it. */
export const left = (w: Write): RecordHandle => w.act === "ask" ? Request : w.record;

/** The record a write leaves: a new one, or the input it changes, which still says what the test's record said of its kind. */
const changedFrom = (s: Writing, w: Write): Rec["value"] => {
  const i = w.act === "modify" ? s.inputs.find((x) => x.record.id === w.record.id) : undefined, said = i?.shows ?? {};
  const paths = Object.keys(w.fields), found = Object.keys(said).filter((p) => !paths.includes(p));
  return sampleOf(w.record, [...paths, ...found], (at) => (paths.includes(at) ? undefined : said[at])).value;
};
const recordFor = (s: Writing, w: Write): Rec => w.act === "ask"
  ? { id: requestIdFor(w.record), value: { id: requestIdFor(w.record), wants: w.record.id, about: "test value", from: s.activity, basis: s.inputs.map((i) => `${i.record.id}/test-value`), raised: "2026-01-31", status: "requested" } }
  : { id: "test-value", value: changedFrom(s, w) };
/** An input as it is when there is work to do: good enough, and saying what calls for the activity. */
export const inputFor = (i: InputRule): Rec => ({ id: "test-value", value: sampleOf(i.record, [...i.enough.fields, ...Object.keys({ ...i.calls, ...i.shows })], (at) => ({ ...i.shows, ...i.calls })[at]).value });
/** What the schema says is wrong with that input, if anything. */
export const inputWrong = (i: InputRule): readonly string[] => wrongWith(i.record, inputFor(i).value as Json);

type Placed = readonly (readonly [string, Rec])[];
/** What the guards read when these records are there, every judge task of the activity having given its first answer. */
const facts = (placed: Placed, a: Activity): Facts => {
  const records = new Map<string, Rec[]>();
  // A type kept as one file has one record, whatever id it is given, so a later one stands in place of the one before.
  for (const [place, r] of placed) records.set(place, [...(onlyIdOf(place) !== null ? [] : records.get(place) ?? []).filter((x) => x.id !== r.id), r]);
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

  // Each record stands under the id the activity gives it, so its check may ask for the very records its work called for.
  const ids = (w: Write): readonly string[] => Object.values(a.tasks).flatMap((t) => t.kind === "generate" && t.writes === placeOf(left(w)) ? (t.each?.(facts(begin, a)) ?? []).flatMap((b) => b.about !== undefined && (w.act !== "ask" || b.fixed?.["wants"] === w.record.id) ? [b.about] : []) : []);
  const mineOf = new Map(s.writes.map((w) => { const r = recordFor(s, w), all = ids(w); return [w, [...new Set(all.length ? all : [r.id])].map((id): Rec => ({ ...r, id, value: "id" in r.value ? { ...r.value, id } : r.value }))] as const; }));
  const isMine = (w: Write, r: Rec): boolean => mineOf.get(w)!.some((x) => x.id === r.id);
  const end: Placed = [...begin, ...s.writes.flatMap((w) => mineOf.get(w)!.map((r) => [placeOf(left(w)), r] as const))];
  if (!a.exit.check(facts(end, a)).ok) out.push("it is not done with every record it is to write there");
  if (!a.exit.check(facts(end.filter(([p, r]) => !s.writes.some((w) => w.onlyIf !== undefined && w.act !== "modify" && p === placeOf(left(w)) && isMine(w, r))), a)).ok) out.push("it is not done where nothing calls for what it writes only sometimes");
  // Where the work calls for several, each one that is missing or lacks a field has to be told.
  for (const w of s.writes) for (const mine of mineOf.get(w)!) {
    const place = placeOf(left(w));
    // Before a modify the record is there as the activity found it, so a record nobody touched must not count as done.
    const before = w.act === "modify" ? begin.filter(([p]) => p === place) : [];
    const rest = [...end.filter(([p, r]) => p !== place || r.id !== mine.id), ...before];
    if (w.onlyIf === undefined && a.exit.check(facts(rest, a)).ok) out.push(w.act === "ask" ? `it is done without asking for ${w.record.id}` : w.act === "modify" ? `it is done with ${w.record.id} as it found it` : `it is done with no ${w.record.id}`);
    if (w.act !== "ask") for (const f of Object.keys(w.fields)) {
      if (a.exit.check(facts([...rest, [place, cut(mine, f)]], a)).ok) out.push(`it is done with ${w.record.id}.${f} left empty`);
    }
  }
  return [...new Set(out)];
};
