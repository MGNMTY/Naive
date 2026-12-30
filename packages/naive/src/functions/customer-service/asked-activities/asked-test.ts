// Holds the specification of what each activity asks a person to the records: every record of an example is a valid one,
// what a person says is in what is written, and each field the activity owes the document register is filled.
//   node packages/naive/src/functions/customer-service/asked-activities/asked-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { validateValue } from "../../../records/validate.ts";
import { drafted } from "../drafted-types/drafted.ts";
import type { Value } from "../silent-activities/shape.ts";
import { asked, settled } from "./asked.ts";

const faults = (type: string, value: Value): readonly string[] => { const r = validateValue(`${type}.schema.json`, value); return r.status === 0 ? [] : [`${type} ${String(value["id"])}: ${r.stdout}${r.stderr}`]; };
/** Whether a value holds something at a field path, in a list in one item at least. */
const holds = (value: unknown, path: readonly string[]): boolean => {
  const [step, ...rest] = path;
  if (step === undefined) return value !== undefined && value !== null;
  if (typeof value !== "object" || value === null) return false;
  const next: unknown = Object.entries(value).find(([k]) => k === step.replace("[]", ""))?.[1];
  return step.endsWith("[]") ? Array.isArray(next) && next.some((x) => holds(x, rest)) : holds(next, rest);
};

/** Which unit comes back is known once it arrives, so the activity after the authorisation writes it. */
const LATER: Readonly<Record<string, string>> = { "6.2.4.1": "6.2.4.2" };

test("every record of an example is a valid record, before and after a person answered", () => {
  assert.deepEqual([
    ...asked.flatMap((s) => [...s.given.flatMap(([type, value]) => faults(type.id, value)), ...[s.stands, s.becomes, s.plain].flatMap((v) => (v ? faults(s.writes.id, { id: s.id, ...v }) : []))]),
    ...settled.flatMap((s) => [...s.given.flatMap(([type, value]) => faults(type.id, value)), ...faults(s.writes.id, { id: s.id, ...s.becomes })]),
  ], []);
});

test("what a person says is written as they said it", () => {
  for (const s of asked) assert.deepEqual(Object.fromEntries(Object.keys(s.answer).map((k) => [k, s.becomes[k]])), s.answer, s.activity);
});

test("each field an activity owes the document register is in what it writes", () => {
  const activities = new Set(asked.map((s) => s.activity));
  const open = drafted.flatMap((d) => d.closes.filter((c) => c.by === "writes" && activities.has(c.activity)).flatMap((c) => {
    const left = [...asked, ...settled].filter((s) => (s.activity === c.activity || s.activity === LATER[c.activity]) && s.writes.id === d.entry.id).flatMap((s) => [s.becomes, ...("plain" in s && s.plain ? [s.plain] : [])]);
    return c.fields.filter((f) => !left.some((v) => holds(v, f.split(".")))).map((f) => `${c.activity} fills no ${d.entry.id}.${f}`);
  }));
  assert.deepEqual(open, []);
});
