// The specification of what the eleven activities write, held to itself, with a step of its own, so a specification that
// breaks is told apart from a rule that breaks it.
//   node packages/naive/src/functions/risk-and-compliance/what-the-activities-write-spec-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { schemaOf } from "../../engine/generators/generate.ts";
import { validateValue } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { ALL, asked, board, cash, control, decision, duty, metric, policy, reading, repair, risk, tested, type Row } from "./what-the-activities-write-values.ts";

test("the specification names only fields its records have, and each activity is one this function has", () => {
  assert.equal(new Set(ALL.map((a) => a.element)).size, 11);
  for (const a of ALL) {
    assert.ok(elements.some((e) => e.id === a.element), a.element);
    for (const w of a.writes) assert.deepEqual(w.fields.filter((k) => !(k in schemaOf(w.record.id).properties)), [], `${a.element} ${w.record.id}`);
    for (const [k, says] of Object.entries(a.inputs)) assert.ok(says.length > 20, `${a.element} says what it does when an input is ${k}`);
  }
});

test("every record the cases start from is one its schema accepts", () => {
  const values: readonly (readonly [string, Row])[] = [["policy", policy()], ["risk", risk("a")], ["corrective-action", repair()], ["metric", metric("m")],
    ["metric-reading", reading("m-1", "m", "2027-05-01", 1)], ["request", asked()], ["board", board], ["obligation", duty("d")], ["control", control("c")],
    ["control-test", tested("t", "c", "2027-05-01", "effective")], ["decision-record", decision("d", "open", "risk")], ["money-summary", cash]];
  for (const [type, value] of values) assert.equal(validateValue(`${type}.schema.json`, value).status, 0, `${type}: ${validateValue(`${type}.schema.json`, value).stdout}`);
});
