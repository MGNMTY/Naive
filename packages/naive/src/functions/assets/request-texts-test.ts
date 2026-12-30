// What the Assets requests say when there are several of a thing at once, or a fact is not on record. One of each is held
// by the agreed specification (./silent-activities-runs.ts); this holds the rest. No model, no files.
// A field given as `null` is left out, as a record without it is stored.
// TEST ONLY: every word, date and sum is made up.
//   node packages/naive/src/functions/assets/request-texts-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Rec } from "../../engine/program/program.ts";
import { allPrograms } from "../programs.ts";
import type { Value } from "./ask-and-decide.ts";
import { SPECIFIED } from "./silent-activities.ts";
import { withFields } from "./run-silent-activity-for-tests.ts";
import { TEST_INPUTS } from "./silent-activities-inputs.ts";

/** What an activity asks for of a business that holds these records, each an input as it should be with fields changed. */
const texts = (activity: string, held: Readonly<Record<string, readonly Value[]>>): readonly string[] => {
  const s = SPECIFIED.find((x) => x.activity === activity), program = allPrograms.find((p) => p.id === s?.process);
  const own = program?.activities[activity] ?? program?.activities[`${activity}.N1`], ask = Object.values(own?.tasks ?? {}).find((t) => t.kind === "compute");
  assert.ok(s && ask?.kind === "compute", `${activity} asks for nothing by code`);
  const records = new Map(s.inputs.map((i): readonly [string, readonly Rec[]] => [placeOf(i.record), (held[i.record.id] ?? []).map((v) => { const value = withFields(TEST_INPUTS[i.record.id] ?? {}, v); return { id: String(value["id"]), value }; })]));
  const f: Facts = { today: "2026-12-26", met: new Set(), verdicts: new Map(), records };
  const got = ask.compute(f);
  assert.ok(Array.isArray(got));
  return (got as readonly Rec[]).map((r) => String(r.value["about"]));
};
const waste = (amount: number | null): Value => ({ id: "w", shipping_name: "TEST waste", ...(amount === null ? {} : { quantity: { amount, unit: "kg" } }) });

test("a place for a goal with two pieces of work, and one with no due date and no team plan", () => {
  assert.deepEqual(texts("10.1.1.1", { goal: [{}], "strategic-initiative": [{}, { id: "b", name: "TEST hire", starts: null, ends: null }], "team-plan": [{ roles: [{ id: "a", occupant: "agent", needed_by: "scale", status: "open" }] }] }),
    ['A place that serves "TEST teach twenty people a week" by 2027-06-01. It has room for TEST open a studio from 2027-01-01 and TEST hire, which has no dates yet. No role in the team plan is held by a person.']);
  assert.deepEqual(texts("10.1.1.1", { goal: [{ due: null }] }),
    [`A place that serves "TEST teach twenty people a week". No due date is on record beside the goal's own words. No planned work needs room. How many people it seats is not on record.`]);
});
test("a study beside two places the business pays for", () => {
  const rent = { amount: 900, currency: "USD", cadence: "monthly" };
  assert.deepEqual(texts("10.1.1.2", { requirement: [{}], lease: [{ rent, premises: [{ name: "TEST room", area: 40, unit: "m2" }, { name: "TEST shed" }] }, { id: "b", rent, premises: null }] }),
    ['What do rents, supply and planning rules look like for "TEST a room for six people with a step-free door"? Today the business pays 900 USD monthly for 40 m2 and TEST shed, whose size is not on record. Today the business pays 900 USD monthly, and the space is not described.']);
});
test("a return that names two items, two loads and two places", () => {
  assert.deepEqual(texts("10.4.9", {
    obligation: [{}],
    "fixed-asset": [{ name: "TEST laptop", cost: 1200, currency: "USD", acquired: "2026-01-10", location: "TEST desk" }, { id: "b", name: "TEST lamp", cost: 40, currency: "EUR", acquired: "2026-01-10", location: null }],
    "waste-manifest": [{ shipped: "2026-05-01", received: "2026-05-02", wastes: [waste(25)] }, { id: "b", shipped: "2026-06-01", received: null, wastes: [waste(5), waste(null)] }],
    lease: [{ start: "2026-01-01", counterparty: "TEST landlord", premises: [{ name: "TEST room" }] }, { id: "b", start: "2026-01-01", counterparty: "TEST owner", premises: null }],
  }), ["TEST yearly report for TEST office, for the year before 2027, due 2027-04-01. It names TEST laptop and TEST lamp, 1200 USD and 40 EUR together, and 1 of 2 items have no place on record. 30 kg of waste was sent, and 1 of 3 wastes do not say how much was sent, and nobody has signed for 1 of 2 loads. 2 places of TEST landlord and TEST owner are leased, and 1 of 2 leases do not describe the space."]);
  assert.match(texts("10.4.9", { obligation: [{}], "waste-manifest": [{ shipped: "2026-05-01", received: "2026-05-02", wastes: [waste(null)] }] })[0] ?? "", /No asset is on the register\. Waste was sent, and how much is not on record\. Nothing is leased\.$/);
});
test("a duty to watch beside two rules, and one with no day on record", () => {
  assert.deepEqual(texts("10.4.10.3", { permit: [{ authority: "TEST office", conditions: "TEST measure the ground each month.", issued: null, lease: null }], obligation: [{ basis: "TEST rule 1" }, { id: "b", basis: "TEST rule 2" }] }),
    ["TEST office asks for this to be watched: TEST measure the ground each month. No day is on record for the watch to begin. The duties on record cite TEST rule 1 and TEST rule 2, which are other ones."]);
});
test("the rule for a material of two classes of which nothing says how much is kept", () => {
  assert.deepEqual(texts("10.4.11.2", { "hazardous-substance": [{ name: "TEST solvent", hazard_classes: ["TEST 3", "TEST 8"], quantity: null }] }),
    ["The rule for keeping TEST solvent, class TEST 3 and TEST 8. How much is kept is not on record. No rule is on record."]);
});
test("an audit of two materials, three loads and two rules", () => {
  assert.deepEqual(texts("10.4.11.4", {
    obligation: [{ basis: "TEST rule 1" }, { id: "b", basis: "TEST rule 2" }], "hazardous-substance": [{ name: "TEST solvent", location: "TEST cabinet" }, { id: "b", name: "TEST acid", location: null }],
    "waste-manifest": [{ received: "2026-05-02" }, { id: "b", received: "2026-06-02" }, { id: "c", received: null }],
  }), ["How TEST solvent is kept in TEST cabinet and how TEST acid is kept, at a place that is not on record, against TEST rule 1 and TEST rule 2. 2 loads were received, on 2026-05-02 and 2026-06-02. One load was sent and nobody has signed for it."]);
});
test("a missed target beside two repairs and two contracts", () => {
  const repair = (cause: string | null): Value => ({ asset: "x", plan: null, kind: "corrective", status: "fulfilled", supplier: null, performed: { finished: "2026-12-20" }, failure: (cause === null ? null : { mode: "TEST stops", cause, detected: "2026-12-19" }) });
  const plan: Value = { targets: [{ id: "days-out", measure: "TEST days out of use", metric: "test-metric", target: 2, unit: "days" }] };
  assert.deepEqual(texts("10.3.2.7", { "maintenance-plan": [plan], metric: [{}], "metric-reading": [{ entity: "TEST workshop" }], "work-order": [{ ...repair("TEST worn belt"), id: "a" }, { ...repair("TEST dust"), id: "b" }, { ...repair(null), id: "c" }], contract: [{}, { id: "z", title: "TEST second contract", terms: [] }] }),
    ["TEST days out of use: 5 against a target of 2, 3 too many. This is for TEST workshop. The repairs show TEST worn belt and TEST dust. A repair on record does not say what failed. The supplier promised TEST repaired within two days. TEST second contract holds no promise."]);
});
