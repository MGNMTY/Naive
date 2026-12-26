// What each silent Finance activity should do once its specification is agreed and built. It fails today, once for
// every activity, and that is its purpose: main's elements name records no type holds, and their programs are empty.
//   node packages/naive/src/checks/silent-activities-acceptance-test.ts
// It reads the element and the program. It does not run the process, so passing it is not proof that the work is
// done well: the process's own test on a real Postgres (on-its-own-tables-test.ts in Strategy) is.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Task } from "../engine/program/program.ts";
import { isOwed } from "../records/record-type.ts";
import { valueOf } from "../functions/metamodel/element.ts";
import { resolvedAll } from "../functions/metamodel/derivations.ts";
import { elements as financeElements } from "../functions/finance/elements.ts";
import { programs } from "../functions/finance/programs.ts";
import { SILENT_ACTIVITIES } from "../functions/finance/silent-activities/index.ts";

const elementOf = new Map(resolvedAll(financeElements).map((e) => [String(e.id), e]));
/** The record types a task creates or changes, by the act it declares. */
const written = (t: Task): readonly string[] =>
  "acts" in t && t.acts ? t.acts.map((a) => a.record.id) : "act" in t && t.act ? [t.act.record.id] : [];

for (const a of SILENT_ACTIVITIES) {
  const wants = a.writes.map((w) => w.record.id);
  test(`${a.activity} ${wants.length ? `writes ${[...new Set(wants)].join(" and ")}` : "works out its figures and writes nothing"}`, () => {
    const e = elementOf.get(a.activity);
    assert.ok(e, "the element exists");
    const outputs = valueOf(e.outputs) ?? [];
    // A policy governs the work, so an element may name it as a control instead of an input.
    const read = new Set([...(valueOf(e.inputs) ?? []).map((i) => i.record.id), ...(valueOf(e.controls) ?? []).map((c) => c.ref.id)]);
    const stored = outputs.filter((o) => o.type === "stored");
    const process = programs.find((p) => a.activity in p.activities);
    const tasks = Object.values(process?.activities[a.activity]?.tasks ?? {});
    const made = tasks.flatMap(written);
    assert.deepEqual({
      storesNoTypeThatDoesNotExist: stored.filter((o) => isOwed(o.record)).map((o) => o.record.id),
      recordsTheElementDoesNotStore: wants.filter((id) => !stored.some((o) => o.record.id === id)),
      recordsTheElementDoesNotRead: a.reads.map((r) => r.record.id).filter((id) => !read.has(id)),
      recordsNoTaskWrites: wants.filter((id) => !made.includes(id)),
      hasTasks: tasks.length > 0,
    }, {
      storesNoTypeThatDoesNotExist: [], recordsTheElementDoesNotStore: [], recordsTheElementDoesNotRead: [], recordsNoTaskWrites: [], hasTasks: true,
    });
  });
}
