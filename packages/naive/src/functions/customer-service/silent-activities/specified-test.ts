// The specification holds together: it covers every activity that writes nothing, every field it names exists, what it
// says is written is a whole record, and the cases it is judged by can be met. It says nothing about what is built.
//   node packages/naive/src/functions/customer-service/silent-activities/specified-test.ts

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { definesPath } from "../../../checks/check-document-contents.ts";
import { elementId } from "../../../core/element-id.ts";
import { create, modify, placeOf } from "../../../engine/program/acts.ts";
import { activity, has, process as programOf, task, unchecked, type Facts, type Program, type Rec } from "../../../engine/program/program.ts";
import { readSchema } from "../../../records/index.ts";
import { validateValue } from "../../../records/validate.ts";
import { Request } from "../../../records/types/request.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { casesOf, patched, type Specified } from "./shape.ts";
import { specified, waiting } from "./specified.ts";

type Row = { readonly activity: string; readonly writes: readonly string[] };
const register = JSON.parse(readFileSync(new URL("../document-contents.json", import.meta.url), "utf8")) as { readonly rows: readonly Row[] };
const wrong = (find: (_s: Specified) => readonly string[]): string[] => specified.flatMap((s) => find(s).map((w) => `${s.activity}: ${w}`));

test("every activity that writes no record is specified once, or says which record type it waits for", () => {
  const silent = register.rows.filter((r) => !r.writes.length).map((r) => r.activity);
  assert.deepEqual([...specified.map((s) => s.activity), ...Object.keys(waiting)].toSorted(), silent.toSorted());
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

test("every record it writes has all its schema requires, and the example is a valid record", () => {
  assert.deepEqual(wrong((s) => s.writes.flatMap((w) => {
    const required = (readSchema(w.record.id) as { readonly required?: readonly string[] }).required ?? [];
    const words = (path: string): unknown => (path === "reasons" ? [{ claim: "Test reason", kind: "context" }] : path === "assumptions" ? ["Test assumption"] : "Test words");
    const value = { id: "test", ...Object.fromEntries(w.fields.map((f) => [f.path, "example" in f ? f.example : words(f.path)])) };
    const { status, stdout, stderr } = validateValue(`${w.record.id}.schema.json`, value);
    return [...required.filter((r) => r !== "id" && !w.fields.some((f) => f.path === r)).map((r) => `${w.record.id} needs ${r}`), ...(status === 0 ? [] : [`${w.record.id}: ${stdout}${stderr}`])];
  })), []);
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
  return { id: `opening-${c.id}`, value: { id: `opening-${c.id}`, wants: "opportunity", about: `${o.need}: ${o.answer}`, from: "6.2.2.6", basis: [`support-case/${c.id}`], raised: today, status: "requested" } };
};
const standIn = (over: { readonly compute?: (_f: Facts) => readonly Rec[]; readonly asks?: boolean } = {}): Program => programOf({ id: elementId("6.2.2"), level: 3 }, {
  activities: { "6.2.2.6": activity({ title: "Test referral", entry: has(placeOf(SupportCase)), exit: unchecked, tasks: {
    raise: task.code.compute({ title: "raise", act: create(Request), reads: [SupportCase], compute: over.compute ?? ((f) => openings(f).map((c) => referred(c, f.today))) }),
    ...(over.asks === false ? {} : { withdraw: task.person({ title: "withdraw", act: modify(Request, ["status"]), reads: [Request], asks: { id: "w", text: "?" }, confirm: { status: "withdrawn" },
      only: (r, f) => !openings(f).some((c) => (r.value["basis"] as readonly string[]).includes(`support-case/${c.id}`)) }) }),
  } }) },
});
const failing = (p: Program): string[] => casesOf(referral).filter((c) => c.holds(p) !== null).map((c) => c.says);

test("a program that does what the specification says meets every case, and one that does not fails the case it breaks", () => {
  assert.deepEqual(failing(standIn()), []);
  assert.deepEqual(failing(standIn({ asks: false })), ["support-case taken back: withdraws"]);
  const careless = (f: Facts) => (f.records.get(placeOf(SupportCase)) ?? []).map((c) => ({ id: `opening-${c.id}`, value: { ...referred(c, f.today).value, about: "Test" } }));
  assert.deepEqual(failing(standIn({ compute: careless })), ["support-case not good enough, nothing says what the customer answered: waits", "support-case changed: writes-again"]);
  assert.equal(failing(standIn({ compute: () => [] })).length, casesOf(referral).length);
});
