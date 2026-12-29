// What process 12.4's programs do with records a person may write that the acceptance cases do not try.
//   node packages/naive/src/functions/external-relationships/12.4-manage-legal-and-ethical-issues/awkward-records-test.ts
// Every record below is a test value.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { runSync } from "../../../core/effect/run.ts";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Program } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { program as governance } from "./12.4.2-manage-corporate-governance-policies/program.ts";
import { program as preventive } from "./12.4.3-develop-and-perform-preventive-law-programs/program.ts";

/** The ids of the requests a program draws up from one record. */
const drawnUp = (p: Program, type: RecordHandle, id: string, value: Readonly<Record<string, unknown>>): readonly string[] => {
  const facts: Facts = { today: "2027-03-01", met: new Set(), verdicts: new Map(), records: new Map([[placeOf(type), [{ id, value }]]]) };
  const [draw] = Object.values(Object.values(p.activities)[0]!.tasks);
  assert.ok(draw?.kind === "compute");
  const made = draw.compute(facts);
  return (Effect.isEffect(made) ? runSync(made) : made).map((r) => r.id);
};
const grant = (over: Readonly<Record<string, unknown>>) => ({ from: "founder", to: "test-role", classes: ["test-class"], scope: "venture", may_redelegate: false, may_merge: false, expires: "2027-02-01", ...over });
const register = (...grants: readonly unknown[]) => ({ register: "delegation", root: "founder", grants });

test("a grant with no id is asked about by who gave it to whom", () => {
  assert.deepEqual(drawnUp(governance, Delegation, "delegation", register(grant({}))), ["wants-delegation--2027-02-01--delegation--founder-to-test-role"]);
});
test("a grant whose id is a person's own words gets a request the door takes", () => {
  assert.deepEqual(drawnUp(governance, Delegation, "delegation", register(grant({ id: "Grant A" }), grant({ id: "grant-2" }))), ["wants-delegation--2027-02-01--delegation--grant-a", "wants-delegation--2027-02-01--delegation--grant-2"]);
});
test("a legal risk that is being treated still asks for its check, and one that is closed does not", () => {
  const risk = { id: "risk-1", category: "legal", treatment: "reduce", cause: "Test cause" };
  assert.deepEqual(drawnUp(preventive, Risk, "risk-1", { ...risk, status: "treating" }), ["wants-control--risk--risk-1"]);
  assert.deepEqual(drawnUp(preventive, Risk, "risk-1", { ...risk, status: "closed" }), []);
});
