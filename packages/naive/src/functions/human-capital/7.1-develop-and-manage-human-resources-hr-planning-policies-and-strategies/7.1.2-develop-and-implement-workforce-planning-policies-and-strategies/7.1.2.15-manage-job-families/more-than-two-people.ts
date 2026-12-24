import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { peopleOf } from "../../../../../engine/workflow-facts.ts";

/** More than two people, so some of them may be doing similar work. */
export const moreThanTwoPeople = Effect.fn("moreThanTwoPeople")(function* (ctx: StepContext) {
  const people = yield* peopleOf(ctx.dir);
  if (people.length > 2) return { holds: true, why: `the venture records ${people.length} people: ${people.map((p) => p.id).join(", ")}` };
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"}, so no two of them are a job family` };
});

/** The rule element 7.1.2.15 runs. */
export const manageJobFamiliesRule: CodeStep = { element: "7.1.2.15", from: "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", step: "manage-job-families", kind: "test", run: moreThanTwoPeople };
