// What each silent Finance activity should do once its specification is agreed and built. RED ON PURPOSE, once for every
// activity: main's elements name records no type holds, and their programs are empty. Nobody weakens one to make it pass.
//
// Each activity is run through the real program, router and files on the small business of its example
// (functions/finance/silent-activities/examples/): with every input in order, with each input missing, not good enough,
// changed and taken back, and again after a person has answered. After every run the whole business is compared, and the
// figures the run says are compared with their exact values. run-one-activity-test.ts shows which wrong builds that catches.
//   node packages/naive/src/checks/silent-activities-acceptance-test.ts
//   node packages/naive/src/checks/silent-activities-acceptance-test.ts 9.2.1.3   only that one
import assert from "node:assert/strict";
import { test } from "node:test";
import { isOwed } from "../records/record-type.ts";
import { valueOf } from "../functions/metamodel/element.ts";
import { resolvedAll } from "../functions/metamodel/derivations.ts";
import { elements } from "../functions/finance/elements.ts";
import { programs } from "../functions/finance/programs.ts";
import { EXAMPLES } from "../functions/finance/silent-activities/examples/index.ts";
import { SILENT_ACTIVITIES } from "../functions/finance/silent-activities/index.ts";
import { problemsOf } from "./run-one-activity-for-tests.ts";

const elementOf = new Map(resolvedAll(elements).map((e) => [String(e.id), e])), only = process.argv.slice(2);
/** Said whole up to a point: an activity nobody has built fails in every state. */
const SHOWN = 4;

for (const a of SILENT_ACTIVITIES) {
  const id = String(a.activity), wants = [...new Set(a.writes.map((w) => w.record.id))];
  if (only.length && !only.includes(id)) continue;
  test(`${id} ${wants.length ? `writes ${wants.join(" and ")}` : "works out its figures and writes nothing"}`, async () => {
    const e = elementOf.get(id), program = programs.find((p) => p.id === id || id in p.activities), example = EXAMPLES[id];
    assert.ok(e && program && example, "the element, its program and its example exist");
    // A policy governs the work, so an element may name it as a control instead of an input.
    const read = new Set([...(valueOf(e.inputs) ?? []).map((i) => i.record.id), ...(valueOf(e.controls) ?? []).map((c) => c.ref.id)]);
    const wrong = [
      ...(valueOf(e.outputs) ?? []).filter((o) => o.type === "stored" && isOwed(o.record)).map((o) => `the element stores ${o.record.id}, which no record type holds`),
      ...a.reads.filter((r) => !read.has(r.record.id)).map((r) => `the element does not name ${r.record.id} among what it reads`),
      ...await problemsOf(a, example, e, program),
    ];
    assert.ok(!wrong.length, `${wrong.slice(0, SHOWN).join("\n")}${wrong.length > SHOWN ? `\nand ${wrong.length - SHOWN} more` : ""}`);
  });
}
