// The specification holds together: it covers every activity that wrote no record, every field it names exists, what it
// says is written is a whole record, and the cases it is judged by can be met. It says nothing about what is built.
//   node packages/naive/src/functions/customer-service/silent-activities/specified-test.ts

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { definesPath } from "../../../checks/check-document-contents.ts";
import { elementId } from "../../../core/element-id.ts";
import { create, modify, modifyRaised, placeOf } from "../../../engine/program/acts.ts";
import { activity, has, process as programOf, task, unchecked, type Facts, type Program, type Rec } from "../../../engine/program/program.ts";
import { readSchema } from "../../../records/index.ts";
import { validateValue } from "../../../records/validate.ts";
import { Request } from "../../../records/types/request.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { casesOf, patched, type Gives, type Specified, type Value, type Words } from "./shape.ts";
import { specified, waiting } from "./specified.ts";

type Row = { readonly activity: string; readonly writes: readonly string[] };
const register = JSON.parse(readFileSync(new URL("../document-contents.json", import.meta.url), "utf8")) as { readonly rows: readonly Row[] };
const wrong = (find: (_s: Specified) => readonly string[]): string[] => specified.flatMap((s) => find(s).map((w) => `${s.activity}: ${w}`));
/** What is written in each case where the activity goes on or writes again. */
const gives = (s: Specified): readonly Gives[] => s.inputs.flatMap((i) => [i.missing, i.poor, i.changed, i.taken_back].flatMap((a) => ("gives" in a ? [a.gives] : [])));

test("every activity that wrote no record is specified once, or says which record type it waits for", () => {
  const named = [...specified.map((s) => s.activity), ...Object.keys(waiting)];
  assert.deepEqual(register.rows.filter((r) => !r.writes.length && !named.includes(r.activity)).map((r) => r.activity), []);
  assert.deepEqual([named.length, named.filter((a) => !register.rows.some((r) => r.activity === a))], [new Set(named).size, []]);
});

test("every field it writes, reads or draws on is a field of its record's schema", () => {
  assert.deepEqual(wrong((s) => [
    ...s.writes.flatMap((w) => w.fields.filter((f) => !definesPath(w.record.id, f.path)).map((f) => `writes ${w.record.id}.${f.path}`)),
    ...s.inputs.flatMap((i) => i.reads.filter((p) => !definesPath(i.record.id, p)).map((p) => `reads ${i.record.id}.${p}`)),
    ...s.writes.flatMap((w) => w.fields.flatMap((f) => f.from)).filter((f) => !definesPath(f.slice(0, f.indexOf(".")), f.slice(f.indexOf(".") + 1))).map((f) => `draws on ${f}`),
  ]), []);
});

test("what a field is drawn from is an input, and every input has a record in the worked example", () => {
  assert.deepEqual(wrong((s) => {
    const inputs = new Set(s.inputs.map((i) => i.record.id));
    return [
      ...s.writes.flatMap((w) => w.fields.flatMap((f) => f.from)).map((f) => f.slice(0, f.indexOf("."))).filter((t) => !inputs.has(t)).map((t) => `${t} is no input`),
      ...[...inputs].filter((t) => !s.given[t]?.length).map((t) => `no ${t} in the example`), ...Object.keys(s.given).filter((t) => !inputs.has(t)).map((t) => `${t} is given and is no input`),
    ];
  }), []);
});

/** A value a field may hold: the example, or for words a text that holds them. */
const held = (path: string, x: unknown): unknown => {
  if (typeof x !== "object" || x === null || !("says" in x)) return x;
  const text = (x as Words).says.join(", ");
  return path === "reasons" ? [{ claim: text, kind: "context" }] : path === "assumptions" ? [text] : text;
};

test("every record it writes has all its schema requires, and is a valid record in the example and in every other case", () => {
  assert.deepEqual(wrong((s) => s.writes.flatMap((w) => {
    const required = (readSchema(w.record.id) as { readonly required?: readonly string[] }).required ?? [];
    const cases: readonly Value[] = [{}, ...gives(s).flatMap((g): readonly Value[] => { const more = g[w.key]; return more ? [more] : []; })];
    return [...required.filter((r) => r !== "id" && !w.fields.some((f) => f.path === r)).map((r) => `${w.record.id} needs ${r}`), ...cases.flatMap((more) => {
      const value = patched({ id: "test", ...Object.fromEntries(w.fields.map((f) => [f.path, held(f.path, f.example)])) }, Object.fromEntries(Object.entries(more).map(([k, v]) => [k, held(k, v)])));
      const { status, stdout, stderr } = validateValue(`${w.record.id}.schema.json`, value);
      return status === 0 ? [] : [`${w.record.id}: ${stdout}${stderr}`];
    })];
  })), []);
});

test("what a case gives names a record the activity writes and a field of it, and changes something", () => {
  assert.deepEqual(wrong((s) => gives(s).flatMap((g) => Object.entries(g).flatMap(([key, more]) => {
    const w = s.writes.find((x) => x.key === key);
    if (!w) return [`${key} is no record it writes`];
    return more === null ? [] : Object.entries(more).flatMap(([path, v]) => {
      const f = w.fields.find((x) => x.path === path);
      return !f ? [`${key}.${path} is no field it writes`] : JSON.stringify(f.example) === JSON.stringify(v) ? [`${key}.${path} is the same as in the example`] : [];
    });
  }))), []);
  assert.deepEqual(wrong((s) => gives(s).flatMap((g) => (Object.keys(g).length ? [] : ["a case gives nothing"]))), []);
});

test("every record of the examples could stand in the business, as given, not good enough and changed", () => {
  assert.deepEqual(wrong((s) => Object.entries(s.given).flatMap(([type, all]) => all.flatMap((value) => {
    const i = s.inputs.find((x) => x.record.id === type);
    return [{}, i?.poor.as ?? {}, i?.changed.as ?? {}].flatMap((as) => {
      const { status, stdout, stderr } = validateValue(`${type}.schema.json`, patched(value, as));
      return status === 0 ? [] : [`${type} ${String(value["id"])} ${JSON.stringify(as)}: ${stdout}${stderr}`];
    });
  }))), []);
});

// One activity written here, only to show that its cases can be met and that each of them can fail.
const referral = specified.find((s) => s.activity === "6.2.2.6") as Specified;
type Opening = { readonly need?: string; readonly answer?: string };
const openings = (f: Facts): readonly Rec[] => (f.records.get(placeOf(SupportCase)) ?? []).filter((c) => { const o = c.value["sales_opening"] as Opening | undefined; return Boolean(o?.need && o.answer); });
const referred = (c: Rec, today: string): Rec => {
  const o = c.value["sales_opening"] as Opening;
  return { id: `wants-opportunity--support-case--${c.id}`, value: { id: `wants-opportunity--support-case--${c.id}`, wants: "opportunity", about: `${o.need}: ${o.answer}`, from: "6.2.2.6", basis: [`support-case/${c.id}`], raised: today, status: "requested" } };
};
/** Whether a person has answered this request, so that nothing writes over it. */
const answered = (f: Facts, id: string): boolean => (f.records.get(placeOf(Request)) ?? []).some((r) => r.id === id && r.value["status"] !== "requested");
const standIn = (over: { readonly compute?: (_f: Facts) => readonly Rec[]; readonly asks?: boolean } = {}): Program => {
  const compute = over.compute ?? ((f: Facts): readonly Rec[] => openings(f).map((c) => referred(c, f.today)).filter((r) => !answered(f, r.id)));
  return programOf({ id: elementId("6.2.2"), level: 3 }, {
  activities: { "6.2.2.6": activity({ title: "Test referral", entry: has(placeOf(SupportCase)), exit: unchecked, tasks: {
    "6.2.2.6.N1": task.code.compute({ title: "raise", act: create(Request), reads: [SupportCase], compute }),
    "6.2.2.6.N2": task.code.compute({ title: "correct", act: modifyRaised(Request, ["about"]), reads: [SupportCase, Request], compute: (f) => compute(f).filter((r) => f.records.get(placeOf(Request))?.some((x) => x.id === r.id)) }),
    ...(over.asks === false ? {} : { "6.2.2.6.N3": task.person({ title: "withdraw", act: modify(Request, ["status"]), reads: [Request], asks: { id: "w", text: "?" }, confirm: { status: "withdrawn" },
      only: (r, f) => !openings(f).some((c) => (r.value["basis"] as readonly string[]).includes(`support-case/${c.id}`)) }) }),
  } }) },
  });
};
const failing = (p: Program): string[] => casesOf(referral).filter((c) => c.holds(p) !== null).map((c) => c.says);
const every = casesOf(referral).map((c) => c.says);

test("a program that does what the specification says meets every case", () => { assert.deepEqual(failing(standIn()), []); });

test("a program that writes one record too many, a field too many, or nothing, meets no case", () => {
  const right = (f: Facts): readonly Rec[] => openings(f).map((c) => referred(c, f.today));
  assert.deepEqual(failing(standIn({ compute: (f) => right(f).flatMap((r) => [r, { id: "junk", value: { ...r.value, id: "junk", about: "Test junk" } }]) })), every);
  assert.deepEqual(failing(standIn({ compute: (f) => right(f).map((r) => ({ id: r.id, value: { ...r.value, note: "Test note" } })) })), every);
  assert.deepEqual(failing(standIn({ compute: () => [] })), every);
});

test("a program that gets one answer wrong fails the case it breaks", () => {
  assert.deepEqual(failing(standIn({ asks: false })), ["support-case taken back: withdraws"]);
  const all = (f: Facts): readonly Rec[] => f.records.get(placeOf(SupportCase)) ?? [];
  const careless = (f: Facts) => all(f).map((c) => ({ id: `wants-opportunity--support-case--${c.id}`, value: referred(c, f.today).value })).filter((r) => !answered(f, r.id));
  assert.deepEqual(failing(standIn({ compute: careless })), ["support-case not good enough, nothing says what the customer answered: waits"]);
  const once = (f: Facts) => (f.records.get(placeOf(Request))?.length ? [] : openings(f).map((c) => referred(c, f.today)));
  assert.deepEqual(failing(standIn({ compute: once })), ["support-case changed: writes-again"]);
  const again = (f: Facts) => openings(f).map((c) => referred(c, f.today));
  assert.deepEqual(failing(standIn({ compute: again })), ["leaves alone what a person answered when it runs again", "support-case changed after a person answered: their record stays as it is"]);
});
