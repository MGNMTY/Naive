import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { nonFounders, peopleOf } from "../../../../../engine/workflow-facts.ts";

/** Somebody besides the founders works on the venture, so there is somebody to develop. */
export const designTalentDevelopmentProgram = Effect.fn("designTalentDevelopmentProgram")(function* (ctx: StepContext) {
  const others = yield* nonFounders(ctx.dir);
  if (others.length) return { holds: true, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders: ${others.map((p) => `${p.id} (${p.role})`).join(", ")}` };
  const people = yield* peopleOf(ctx.dir);
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"} and every one of them is a founder` };
});

/** The rule element 7.1.2.8 runs. */
export const designTalentDevelopmentProgramRule: CodeStep = { element: "7.1.2.8", from: "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", step: "design-talent-development-program", kind: "test", run: designTalentDevelopmentProgram };
