// What 6.3.4.2 does with several pieces of work and several roles at once, and with none. The worked example of
// ../../silent-activities plays one of each.
//   node packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.4-service-products/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { claim, question } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { business, having, idsOf, run, textOf } from "../test-business.ts";
import { program } from "./program.ts";

const boiler: Value = { ...claim, id: "boiler", reason: "service", summary: "Service the boiler", due: "2027-01-10T09:00:00Z" }, pump: Value = { ...claim, id: "pump", reason: "service", summary: "Service the pump" };
const role = (id: string, name: string, status = "filled"): Value => ({ id, name, occupant: "person", needed_by: "beachhead", status });
const plan = (...roles: readonly Value[]): Value => ({ venture: "test-business", roles });

test("6.3.4.2 asks for one schedule for each piece of open service work", () => {
  const b = business([SupportCase, [question, boiler, { ...pump, id: "done", status: "closed" }, pump]], [TeamPlan, [plan(role("founder", "Founder"), role("service-technician", "Technician"))]]);
  const { wrote, done, after } = run(program, "6.3.4.2", b, "2027-01-04");
  assert.deepEqual(idsOf(wrote), ["wants-shift-schedule--support-case--boiler", "wants-shift-schedule--support-case--pump"]);
  assert.match(textOf(wrote, "wants-shift-schedule--support-case--boiler"), /Service the boiler, by 2027-01-10, for Technician.*"raised":"2027-01-04"/);
  assert.match(textOf(wrote, "wants-shift-schedule--support-case--pump"), /Service the pump, no day is agreed, for Technician/);
  assert.ok(done);
  assert.deepEqual(run(program, "6.3.4.2", after, "2027-01-05").wrote, []);
});

test("6.3.4.2 names the filled seats before an open one, and nobody when no role serves customers", () => {
  const b = business([SupportCase, [boiler]], [TeamPlan, [plan(role("support", "Support lead", "open"), role("field-service", "Fitter"))]]);
  assert.match(textOf(run(program, "6.3.4.2", b).wrote, "wants-shift-schedule--support-case--boiler"), /for Fitter"/);
  const { wrote } = run(program, "6.3.4.2", having(b, TeamPlan, [plan(role("founder", "Founder"))]));
  assert.match(textOf(wrote, "wants-shift-schedule--support-case--boiler"), /nobody is named/);
  assert.deepEqual(wrote.map((r) => r.value["basis"]), [["support-case/boiler"]]);
});

test("6.3.4.2 names an open seat and never one that is only planned", () => {
  const b = business([SupportCase, [boiler]], [TeamPlan, [plan(role("support", "Support lead", "planned"), role("field-service", "Fitter", "open"))]]);
  const said = textOf(run(program, "6.3.4.2", b).wrote, "wants-shift-schedule--support-case--boiler");
  assert.match(said, /for Fitter, whose seat is open/);
  assert.doesNotMatch(said, /Support lead/);
});

test("6.3.4.2 does not open while there is no service work, and asks to withdraw the request of work that is done", () => {
  const b = business([SupportCase, [boiler, pump]]), first = run(program, "6.3.4.2", b).after;
  assert.equal(run(program, "6.3.4.2", business([SupportCase, [question]])).opened, false);
  const later = run(program, "6.3.4.2", having(first, SupportCase, [{ ...boiler, status: "resolved" }, pump]));
  assert.deepEqual([later.withdraw, later.wrote, later.done], [["wants-shift-schedule--support-case--boiler"], [], true]);
});
