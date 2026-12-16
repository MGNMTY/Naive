// The hand-written code steps of capabilities's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (capabilities-test.ts tests them).
//
// Each is a test a step to consider is settled with. How many active processes carry a check, how many people the
// venture records, whether a process has gone stale and how many functions the venture runs are rules over its
// records. How many of those people a change touches is not a rule, so the people tests settle their step only when
// the venture records too few people for the `when` to hold whoever the change touches.

import { Effect } from "effect";
import { now } from "../../platform/clock.ts";
import type { People, Process } from "../../records/types/records.d.ts";
import { departmentsOf, readRecord, recordsUnder } from "../workflow-facts.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

/** More than three active processes carry a step that checks or approves before work goes on. */
export const processesWithChecks = Effect.fn("processesWithChecks")(function* (ctx: StepContext) {
  const checked = (yield* recordsUnder<Process>(ctx.dir, "capabilities/processes"))
    .map(({ record }) => record)
    .filter((p) => p.status === "active" && (p.steps ?? []).some((s) => s.control_point));
  if (checked.length > 3) return { holds: true, why: `${checked.length} active processes carry a check: ${checked.map((p) => p.id).join(", ")}` };
  return { holds: false, why: `${checked.length} active process${checked.length === 1 ? "" : "es"} carry a check, which is not more than three` };
});

/** Half a year, the two quarters a process may go unreviewed before the catalog has gone stale. */
const TWO_QUARTERS_MS = 183 * 86400000;

/** At least `least` people work in the venture, counted from the people record. */
const atLeastPeople = (least: number) => Effect.fnUntraced(function* (ctx: StepContext) {
  const people = (yield* readRecord<People>(ctx.dir, "people/people.json"))?.people ?? [];
  if (people.length >= least) return { holds: true, why: `the venture records ${people.length} people: ${people.map((p) => p.id).join(", ")}` };
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"}, so no change touches the work of ${least}` };
});

/** More than one person does the work, so somebody can champion the change. */
export const moreThanOnePerson = Effect.fn("moreThanOnePerson")(atLeastPeople(2));

/** Three or more people work in the venture, so a design team has members. */
export const threeOrMorePeople = Effect.fn("threeOrMorePeople")(atLeastPeople(3));

/** A process in the catalog is retired, or has gone more than two quarters without a review. */
export const staleProcess = Effect.fn("staleProcess")(function* (ctx: StepContext) {
  const stale = (yield* recordsUnder<Process>(ctx.dir, "capabilities/processes"))
    .map(({ record }) => record)
    .filter((p) => p.status === "retired" || !p.last_reviewed || Date.parse(`${p.last_reviewed}T00:00:00Z`) < now().getTime() - TWO_QUARTERS_MS);
  if (stale.length) return { holds: true, why: `${stale.length} process${stale.length === 1 ? " is" : "es are"} retired or unreviewed for more than two quarters: ${stale.map((p) => `${p.id} (${p.status}, reviewed ${p.last_reviewed ?? "never"})`).join(", ")}` };
  return { holds: false, why: "every process in the catalog is live and was reviewed inside two quarters" };
});

/** The venture runs three or more functions, each of which keeps records of its own. */
export const threeOrMoreFunctions = Effect.fn("threeOrMoreFunctions")(function* (ctx: StepContext) {
  const departments = yield* departmentsOf(ctx.dir);
  if (departments.length >= 3) return { holds: true, why: `the venture runs ${departments.length} functions: ${departments.join(", ")}` };
  return { holds: false, why: `the venture runs ${departments.length} function${departments.length === 1 ? "" : "s"}, fewer than three` };
});

/** Each place one of capabilities' old workflow steps used a body or a test, keyed by the element it served. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "13.3.4.2", from: "capabilities/13-3-4-implement-and-maintain-the-enterprise-quality", step: "plan-and-deploy-eqms-scope", kind: "test", run: processesWithChecks },
  { element: "13.4.1.3", from: "capabilities/13-4-1-plan-for-change", step: "identify-change-champions", kind: "test", run: moreThanOnePerson },
  { element: "13.4.1.4", from: "capabilities/13-4-1-plan-for-change", step: "form-design-team", kind: "test", run: threeOrMorePeople },
  { element: "13.4.1.9", from: "capabilities/13-4-1-plan-for-change", step: "assess-cultural-context", kind: "test", run: staleProcess },
  { element: "13.5.1.2", from: "capabilities/13-5-1-develop-km-strategy", step: "define-core-and-unit-roles", kind: "test", run: threeOrMoreFunctions },
];
