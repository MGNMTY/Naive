// The specification of the record types this function asks for (record-types-asked-for.ts), held to the register, the data
// model and itself. It passes before any type is written, and stands apart from record-types-asked-for-test.ts, which is
// red until they are, so that a break here is seen.
//   node packages/naive/src/functions/risk-and-compliance/record-types-asked-for-spec-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { runSync } from "../../core/effect/run.ts";
import { isFieldPath } from "../../core/field-path.ts";
import { readDataModel } from "../../records/index.ts";
import { Validator, type Json } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { ASKED_FOR, CHOICES, OWNED_ELSEWHERE, REFUSED, type Content } from "./record-types-asked-for.ts";
import { itemOf, named, pointsAt, readRegister, recordOf, typeOf, wholeSchema, wrongOf } from "./record-types-asked-for-values.ts";

const register = runSync(readRegister);

const placed: readonly Content[] = [...ASKED_FOR.flatMap((t) => [...t.holds, ...t.lends]), ...[...REFUSED, ...OWNED_ELSEWHERE, ...CHOICES].flatMap((x) => x.contents)];

test("every content that waits for a record type is placed once: asked for, refused, another function's, or a person's choice", () => {
  const waiting = register.rows.flatMap((r) => r.contents.flatMap((i, at) => (i.fix === "add-field" && !i.holder ? [named({ activity: r.activity, at })] : [])));
  const names = placed.map(named);
  assert.equal(new Set(names).size, names.length, "none is placed twice");
  assert.deepEqual(waiting.filter((w) => !names.includes(w)), [], "none is left out");
  for (const c of placed) itemOf(register, c);
});

test("each type states a fact, its class and why, and names only fields and types that hold together", () => {
  for (const t of ASKED_FOR) {
    for (const f of Object.keys(t.fields)) assert.ok(isFieldPath(f), `${t.type}.${f} is a field path`);
    const defines = (path: string): boolean => Object.keys(t.fields).some((f) => f === path || f.startsWith(`${path}.`) || f.startsWith(`${path}[]`));
    for (const r of [...t.required, ...t.not_empty]) assert.ok(defines(r), `${t.type} asks for ${r}, which it defines`);
    for (const l of t.not_empty) assert.ok(t.required.includes(l), `${t.type}.${l} must hold an item, so a record must have it`);
    for (const h of t.holds) for (const f of h.fields) assert.ok(f in t.fields, `${t.type}.${f} is one of its fields`);
    for (const c of Object.keys(t.computed)) assert.ok(!(c in t.fields), `${t.type}.${c} is worked out, so it is not stored`);
    for (const [f, [kind]] of Object.entries(t.fields)) {
      const to = pointsAt(kind);
      assert.ok(to === null || typeOf(to) || ASKED_FOR.some((x) => x.type === to), `${t.type}.${f} points at a type that exists: ${to}`);
    }
    assert.ok(elements.some((e) => e.id === t.writer), `${t.writer} is an activity of this function`);
    const there = readDataModel().records.filter((r) => r.id !== t.type && "route" in r && r.route === t.folder);
    assert.deepEqual(there.map((r) => r.id), [], `no other type keeps its records at ${t.folder}`);
  }
});

test("each value the tests use fits the schema the specification writes out, and each wrong one does not", () => {
  for (const t of ASKED_FOR) {
    const checker = new Validator(new Map());
    const whole = wholeSchema(t) as { [key: string]: Json };
    const takes = (record: Record<string, unknown>): boolean => { const { id: _id, ...own } = record; return checker.validate(own as { [key: string]: Json }, whole, "").length === 0; };
    assert.ok(takes(recordOf(t)), `${t.type} takes a whole record`);
    for (const [f, [kind]] of Object.entries(t.fields)) for (const w of wrongOf(kind)) {
      assert.equal(takes(recordOf(t, [f, (h, n) => { h[n] = w; }])), false, `${t.type}.${f} refuses ${JSON.stringify(w)}`);
    }
  }
});
