// Tests for the unsettled-decisions list (only standing decisions on main, EE-409's shrink-only rule).
import { test } from "node:test";
import assert from "node:assert/strict";
import { lowered, problems, unsettled } from "./decisions-unsettled.ts";

test("unsettled lists every decision not in force, by id order", () => {
  assert.deepEqual(unsettled([{ id: "EE-10", status: "in-force" }, { id: "EE-9", status: "proposed" }, { id: "EE-2", status: "superseded" }]), { "EE-2": "superseded", "EE-9": "proposed" });
});

test("a new unsettled decision fails, a changed status fails, a settled listed one fails until --fix", () => {
  assert.deepEqual(problems({ "EE-1": "proposed" }, { "EE-1": "proposed" }), []);
  assert.ok(problems({}, { "EE-5": "proposed" })[0]!.includes("EE-5"));
  assert.ok(problems({ "EE-5": "proposed" }, { "EE-5": "superseded" })[0]!.includes("listed as proposed"));
  assert.ok(problems({ "EE-5": "proposed" }, {})[0]!.includes("--fix"));
});

test("lowered drops settled entries and never adds one", () => {
  assert.deepEqual(lowered({ "EE-1": "proposed", "EE-2": "superseded" }, { "EE-2": "superseded", "EE-3": "proposed" }), { "EE-2": "superseded" });
});
