// The level limits (B1): the table equals the levels view's two tables, the operation-to-engine rule passes every step
// the grammar writes and fails a step whose performer the table does not allow, and a level's limits print from the table.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { open, type Element } from "./element.ts";
import { elementId } from "../../core/element-id.ts";
import type { CodeStep } from "../../engine/element-code/types.ts";
import { activity, process, task, unchecked, unwritten, type Step } from "../../engine/program/program.ts";
import { ENGINES, LEVEL_LIMITS, OPERATIONS, OPERATION_LIMITS, PERFORMER_ENGINES, limitsOf, programEngineProblems, stepEngineProblems } from "./level-limits.ts";

const VIEW = fileURLToPath(new URL("../../../../../docs/master/B1-levels-0-to-6/README.md", import.meta.url));
const view = readFileSync(VIEW, "utf8");

/** A cell as a person reads it: links become their text, code marks go. */
const plain = (cell: string): string => cell.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replaceAll("`", "").trim();
/** The body rows of the first table under a heading, as plain cells. */
const tableUnder = (heading: string): string[][] => {
  const from = view.indexOf(`\n${heading}\n`);
  assert.ok(from >= 0, `the view has the heading ${heading}`);
  const lines = view.slice(from + 1).split("\n");
  const start = lines.findIndex((l) => l.startsWith("|"));
  const stop = lines.findIndex((l, i) => i > start && !l.startsWith("|"));
  return lines.slice(start + 2, stop).map((r) => r.slice(2, -2).split(" | ").map(plain));
};

test("the levels table equals the view's levels at a glance, row by row", () => {
  const rows = tableUnder("### The levels at a glance");
  assert.equal(rows.length, 7);
  assert.deepEqual(
    LEVEL_LIMITS.map((l) => [`${l.level} ${(["Venture", "Function", "Process group", "Process", "Activity", "Task", "Step"] as const)[l.level]}`, l.is, l.namesFrom, l.ownsRecords, l.icom]),
    rows,
  );
});

test("the operation table equals the view's level 6 allowed pairs, row by row", () => {
  const rows = tableUnder("### Level 6 allowed operation-to-engine pairs");
  assert.deepEqual(OPERATION_LIMITS.map((o) => [o.operation, o.says]), rows);
});

test("the operations and engines are the six and the four the view's Structure row names", () => {
  assert.match(view, new RegExp(`six level 6 operations \\(${OPERATIONS.map((o) => `\`${o}\``).join(", ")}\\); four engines \\(${ENGINES.join(", ")}\\)`));
});

test("a process group is the lowest level that owns records, and levels 3 to 6 own none", () => {
  assert.deepEqual(LEVEL_LIMITS.map((l) => l.owns), [true, true, true, false, false, false, false]);
  assert.match(LEVEL_LIMITS[2]?.ownsRecords ?? "", /^Lowest level owning records/);
});

test("an activity performs nothing itself, a task and a step perform, and the view says nothing of levels 0 to 3", () => {
  assert.deepEqual(LEVEL_LIMITS.map((l) => l.performs), [null, null, null, null, false, true, true]);
});

test("each operation's engines: compute and compile are code only, decide is person only, judge is the judge", () => {
  const engines = Object.fromEntries(OPERATION_LIMITS.map((o) => [o.operation, o.engines]));
  assert.deepEqual(engines, {
    store: ["code", "model", "person"], compute: ["code"], compile: ["code"], judge: ["judge"], decide: ["person"], communicate: ["code"],
  });
  assert.deepEqual(PERFORMER_ENGINES, { code: ["code"], worker: ["model", "judge"], person: ["person"] });
});

const step = (op: Step["op"], by: Step["by"]): Step => ({ id: "s1", op, by, node: null, before: null, after: null });

test("a compute or compile step by a worker or a person fails, and a judge step by code fails", () => {
  for (const [op, by] of [["compute", "worker"], ["compute", "person"], ["compile", "worker"], ["compile", "person"], ["judge", "code"], ["judge", "person"]] as const) {
    const p = stepEngineProblems("1.1.1.1.N1", [step(op, by)]);
    assert.equal(p.length, 1, `${op} by ${by}`);
    assert.equal(p[0]?.rule, "engine-not-allowed");
    assert.match(p[0]?.detail ?? "", new RegExp(`${op}.*${by}`));
  }
});

test("a compute or compile step by code and a judge step by a worker pass; an operation the view does not name is not judged", () => {
  assert.deepEqual(stepEngineProblems("x", [step("compute", "code"), step("compile", "code"), step("judge", "worker"), step("generate", "worker"), step("ask", "person"), step("hold", "person")]), []);
});

const el = (id: string, level: Element["level"], parent: string): Element => open({ id, level, parent: elementId(parent), pcf_id: null });
const body: CodeStep = { element: "1.1.1.1", from: "strategy/w", step: "s", kind: "body", run: () => Effect.succeed({ ok: true, why: "" }) };
const prompt = { id: "p", text: "t" };

test("every task kind the grammar expands passes the operation-to-engine rule", () => {
  const p = process(el("1.1.1", 3, "1.1"), { activities: { "1.1.1.1": activity({ title: "a", entry: unwritten, exit: unchecked, tasks: {
    "1.1.1.1.N1": task.worker.generate({ title: "g", reads: ["a"], writes: "b", schema: "b", prompt, fetches: ["c"] }),
    "1.1.1.1.N2": task.worker.judge({ title: "j", judges: "b", question: prompt, answers: ["yes", "no"] }),
    "1.1.1.1.N3": task.code.compute({ title: "c", reads: ["a"], writes: "b", compute: () => [] }),
    "1.1.1.1.N4": task.code.rule("r", body),
    "1.1.1.1.N5": task.code.sources({ title: "s", of: ["b"] }),
    "1.1.1.1.N6": task.person({ title: "p", reads: ["b"], writes: "b", asks: prompt, confirm: {} }),
    "1.1.1.1.N7": task.send({ title: "e", reads: ["b"], sends: "d" }),
    "1.1.1.1.N8": task.hole("h", "not written"),
  } }) } });
  assert.deepEqual(programEngineProblems(p), []);
});

test("a level's limits print from the table: an activity performs nothing, a step lists its operations and engines", () => {
  const four = limitsOf(4).join("\n");
  assert.match(four, /^level 4 activity/);
  assert.match(four, /performs: no/);
  assert.match(four, /owns records: no/);
  const two = limitsOf(2).join("\n");
  assert.match(two, /owns records: yes, Lowest level owning records/);
  const six = limitsOf(6).join("\n");
  assert.match(six, /compute: code \(code only\)/);
  assert.match(six, /decide: person \(person only/);
  assert.equal(limitsOf(6).filter((l) => l.startsWith("  ")).length, OPERATIONS.length);
  assert.ok(!limitsOf(4).some((l) => l.startsWith("  ")), "only level 6 lists the operations");
});
