// What is wrong with the worked example of a silent activity, whether or not anybody has built the activity. Empty when
// the example is whole: every state of every input is tried, every record is valid, and every field and figure the
// specification names is seen at least once, so none of them is only words.
import { validateValue } from "../records/validate.ts";
import type { Example, InState, Rec, Result } from "../functions/finance/silent-activities/example.ts";
import type { Answer, Reads, SilentActivity } from "../functions/finance/silent-activities/shape.ts";
import { asKept, fileOf, giversOf, holds, inState, same, topOf, valuesOf } from "./run-one-activity-for-tests.ts";

/** Records a person answers after the activity opened them, so an example has to show what a later change does to one. */
const ANSWERED = ["decision-record", "request"];
/** On a decision a person has answered, a new wording waits in this field, and the answer stands. */
const WAITS_IN = "proposed";
const invalid = (r: Rec): string | null => { const v = validateValue(r.record.schema, asKept(r.value)); return v.status === 0 ? null : (v.stdout || v.stderr).trim().split("\n").slice(0, 2).join(" "); };

export const exampleFaults = (a: SilentActivity, e: Example): readonly string[] => {
  const out: string[] = [], givers = giversOf(a), figures = a.worksOut.map((w) => w.what), business = new Map(e.business.map((r) => [fileOf(r), r]));
  const cases: readonly InState[] = [...e.missing, ...e.notGoodEnough, ...e.changed, ...e.takenBack], results = [e.then, ...cases.flatMap((c) => c.then ? [c.then] : [])];

  for (const r of [...e.business, ...results.flatMap((x) => x.leaves), ...(e.answered ?? []).flatMap((x) => x.leaves)]) { const why = invalid(r); if (why) out.push(`the test ${r.record.id} ${r.id} is not valid: ${why}`); }
  for (const c of cases) if (c.set) for (const r of inState(e.business, c).filter((b) => b.record.id === c.input.id)) { const why = invalid(r); if (why) out.push(`${c.input.id} ${JSON.stringify(Object.keys(c.set))} set for a state is not valid: ${why}`); }
  for (const r of e.business) if (!/test/i.test(JSON.stringify(r.value))) out.push(`the ${r.record.id} ${r.id} does not say it is a test`);
  if (business.size < e.business.length) out.push("two records of the business are kept in one file");
  const read = new Set(a.reads.map((r) => r.record.id));
  for (const r of a.reads) if (!e.business.some((b) => b.record.id === r.record.id)) out.push(`it reads ${r.record.id} and its test business has none`);
  for (const b of e.business) if (!read.has(b.record.id)) out.push(`the test business has a ${b.record.id}, which it does not read`);

  // What it leaves is only what the specification says it writes.
  const left = (at: string, r: Rec, there: readonly Rec[], may: (_k: string) => boolean): void => {
    const fields = givers.get(r.record.id), was = there.findLast((b) => fileOf(b) === fileOf(r));
    if (!fields) { out.push(`${at} leaves a ${r.record.id}, which it does not write`); return; }
    const kept = asKept(r.value), before = asKept(was?.value ?? {});
    for (const k of new Set([...Object.keys(kept), ...Object.keys(before)])) if (!fields.has(k) && !same(kept[k], before[k]) && !may(k)) out.push(`${at} fills ${r.record.id}.${k}, which the specification does not name`);
  };
  for (const r of e.then.leaves) left("the first run", r, e.business, () => false);
  // A record is held against the business as it stood in that state: one that was taken away is made afresh.
  for (const c of cases) for (const r of c.then?.leaves ?? []) left(`${c.input.id} in another state`, r, inState(e.business, c), () => false);
  for (const x of e.answered ?? []) for (const r of x.leaves) left("after an answer it", r, inState(e.business, { input: x.input, set: x.change }), (k) => k === WAITS_IN || (k in x.set && r.record.id === x.record.id));
  for (const [type, fields] of givers) {
    const mine = results.flatMap((x) => x.leaves).filter((r) => r.record.id === type);
    if (!e.then.leaves.some((r) => r.record.id === type)) out.push(`it writes ${type} and its first run leaves none`);
    for (const k of fields.keys()) if (!mine.some((r) => { const was = business.get(fileOf(r))?.value[k]; return r.value[k] !== undefined && !same(asKept({ v: was }), asKept({ v: r.value[k] })); })) out.push(`no state shows ${type}.${k} being filled`);
  }
  // A copied value has to be one the business holds.
  const writtenOnce = (type: string): boolean => [...a.writes].filter((x) => x.record.id === type).length === 1;
  for (const w of a.writes) for (const f of w.fields) if (f.by === "copied" && f.from.every((s) => /^[a-z0-9-]+\.\S+$/.test(s))) {
    const source = f.from.flatMap((s) => valuesOf(e.business, s)), got = valuesOf(e.then.leaves, `${w.record.id}.${f.field}`);
    // Two writes of one type share their fields, so a value counts when any write of the type explains it.
    if (writtenOnce(w.record.id)) for (const v of got) if (!source.some((s) => s === v || v.endsWith(`/${s}`))) out.push(`${w.record.id}.${f.field} is ${v}, which none of ${f.from.join(", ")} holds`);
  }

  const says = (at: string, x: Result): void => {
    for (const what of figures) if (!(what in x.says)) out.push(`${at} does not say what "${what}" is, or that it cannot be known (null)`);
    for (const what of Object.keys(x.says)) if (!figures.includes(what)) out.push(`${at} says "${what}", which the specification does not work out`);
  };
  for (const [n, x] of results.entries()) says(n === 0 ? "the first run" : "a later state", x);
  for (const what of figures) if (e.then.says[what] === null) out.push(`the first run cannot say "${what}", so no test shows its value`);

  const tried = (state: string, all: readonly InState[], answerOf: ((_r: Reads) => Answer) | null): void => {
    for (const r of a.reads) if (!all.some((c) => c.input.id === r.record.id)) out.push(`it never tries ${r.record.id} ${state}`);
    for (const c of all) {
      const r = a.reads.find((x) => x.record.id === c.input.id);
      if (!r) { out.push(`it tries ${c.input.id} ${state}, which it does not read`); continue; }
      const answer = answerOf?.(r);
      // An answer that asks a person instead may open the question at once or wait for them, so it can go either way.
      if (answer && !(answer.do === "use another source" && answer.source === "a person") && holds(answer) !== (c.then === undefined)) out.push(`it tries ${c.input.id} ${state}: the answer is to ${answer.do}, and the example ${c.then ? "goes on" : "holds"}`);
      if (state === "missing" ? c.set !== null : c.set === null && state !== "taken back") out.push(`it tries ${c.input.id} ${state} and ${c.set === null ? "takes it away" : "leaves it there"}`);
      const reads = new Set(r.fields.map(topOf));
      for (const k of Object.keys(c.set ?? {})) if (!reads.has(k)) out.push(`it tries ${c.input.id} ${state} by its ${k}, which it does not say it reads`);
      if (c.set && e.business.filter((b) => b.record.id === c.input.id).every((b) => same(asKept(b.value), asKept({ ...b.value, ...c.set })))) out.push(`it tries ${c.input.id} ${state} and changes nothing`);
    }
  };
  tried("missing", e.missing, (r) => r.missing.nobodyLooked);
  tried("not good enough", e.notGoodEnough, (r) => r.notGoodEnough);
  tried("changed", e.changed, null);
  tried("taken back", e.takenBack, (r) => r.takenBack);
  const altered = (x: Result): boolean => !same(x.leaves.map((r) => asKept(r.value)), e.then.leaves.map((r) => asKept(r.value))) || !same(x.says, e.then.says);
  if (!e.changed.some((c) => altered(c.then))) out.push("no changed input changes anything, so a run that never looks again would pass");

  for (const type of ANSWERED) if (givers.has(type) && e.then.leaves.some((r) => r.record.id === type && !business.has(fileOf(r))) && !e.answered?.some((x) => x.record.id === type)) out.push(`it opens a ${type} and never shows what a change does once a person has answered it`);
  for (const x of e.answered ?? []) {
    if (!read.has(x.input.id)) out.push(`after an answer it changes ${x.input.id}, which it does not read`);
    for (const r of e.then.leaves.filter((l) => l.record.id === x.record.id)) { const why = invalid({ ...r, value: { ...r.value, ...x.set } }); if (why) out.push(`the answered ${x.record.id} is not valid: ${why}`); }
    if (!e.changed.some((c) => c.input.id === x.input.id && same(asKept(c.set), asKept(x.change)) && c.then.leaves.some((l) => l.record.id === x.record.id && !e.then.leaves.some((f) => fileOf(f) === fileOf(l) && same(asKept(f.value), asKept(l.value)))))) out.push(`the change after an answered ${x.record.id} is not one that would redraw it while it is open, so nothing is shown by leaving it alone`);
  }
  if (/[\u2013\u2014]/.test(JSON.stringify([e.then, cases]))) out.push("it uses a long dash");
  return out;
};
