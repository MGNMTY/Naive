import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { nonFounders, peopleOf } from "../../../../../engine/workflow-facts.ts";

/** Somebody besides the founders works on the venture, so there is somebody to tell. */
export const someoneBesidesTheFounders = Effect.fn("someoneBesidesTheFounders")(function* (ctx: StepContext) {
  const others = yield* nonFounders(ctx.dir);
  if (others.length) return { holds: true, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders: ${others.map((p) => `${p.id} (${p.role})`).join(", ")}` };
  const people = yield* peopleOf(ctx.dir);
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"} and every one of them is a founder` };
});

/** The rule element 7.1.1.7 runs. */
export const communicateHrStrategiesRule: CodeStep = { element: "7.1.1.7", from: "human-capital/7-1-1-develop-human-resources-strategy", step: "communicate-hr-strategies", kind: "test", run: someoneBesidesTheFounders };
