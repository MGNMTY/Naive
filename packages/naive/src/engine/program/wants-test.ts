// Working out what a person is asked for tries the waiting work's own rule on stand-in values (./wants.ts). A record type
// with many word lists has more values than can ever be tried, so the rule is asked a bounded number of times, counted and
// never timed, and the same words are not asked about twice (docs/master/B8-inputs-import-fail-request/what-a-run-lacks.md,
// RL-16, EE-651). Records and rules are made up for the test.
//   node packages/naive/src/engine/program/wants-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import type { Facts, Guard, Rec } from "./program.ts";
import { ASKINGS, wantsOf, type Blank } from "./wants.ts";

const PLACE = "test/boxes", WORDS = ["red", "green", "blue", "black", "white"], LISTS = Array.from({ length: 9 }, (_, i) => `list_${i}`);
const blank: Blank = { fill: [], value: {}, fields: { ...Object.fromEntries(LISTS.map((k) => [k, { type: "string", enum: WORDS }])), owner: { type: "string" } } };
const boxes: readonly Rec[] = Array.from({ length: 25 }, (_, i) => ({ id: `box-${i}`, value: { id: `box-${i}` } }));
const facts = (rs: readonly Rec[]): Facts => ({ met: new Set(), records: new Map([[PLACE, rs]]) } as unknown as Facts);
/** A rule over the boxes that counts how often it is asked. */
const counting = (yes: (_v: Readonly<Record<string, unknown>>) => boolean) => {
  const seen = { times: 0 };
  const guard: Guard = { says: "a box is right", reads: [PLACE], holds: (f) => { seen.times += 1; return (f.records.get(PLACE) ?? []).some((r) => yes(r.value)); } };
  return { guard, seen };
};

test("a rule that copies every record and never says yes is asked a bounded number of times", () => {
  const { guard, seen } = counting((v) => { const all = { ...v }; return LISTS.every((k) => all[k] === "purple"); });
  wantsOf(guard, facts(boxes), () => blank);
  assert.ok(seen.times < 5 * ASKINGS, `asked ${seen.times} times`);
});

test("a rule that looks at one field is asked once for each thing that field may say", () => {
  const { guard, seen } = counting((v) => v["list_3"] === "purple");
  wantsOf(guard, facts(boxes.slice(0, 1)), () => blank);
  assert.ok(seen.times < 200, `asked ${seen.times} times`);
});

test("what it finds is the same: the least that lets the work begin, on the record that lacks the least", () => {
  const { guard } = counting((v) => v["list_8"] === "white" && Boolean(v["owner"]));
  const [first, ...more] = wantsOf(guard, facts([...boxes, { id: "box-25", value: { id: "box-25", list_8: "white" } }]), () => blank);
  assert.deepEqual([more.length, first?.id, first?.checks.map((x) => x.field)], [0, "box-25", ["owner"]]);
});
