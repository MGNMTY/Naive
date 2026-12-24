import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { nonFounders, peopleOf } from "../../../../../engine/workflow-facts.ts";

/** Somebody besides the founders works in the venture, so a change of design would move their work. */
export const someoneBesidesTheFounders = Effect.fn("someoneBesidesTheFounders")(function* (ctx: StepContext) {
  const people = yield* peopleOf(ctx.dir);
  const others = yield* nonFounders(ctx.dir);
  if (others.length) return { holds: true, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders: ${others.map((p) => `${p.id} (${p.role})`).join(", ")}` };
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"} and every one of them is a founder` };
});

/** The rule element 1.2.5.4 runs. */
export const performOrganizationRedesignWorkshopsRule: CodeStep = { element: "1.2.5.4", from: "strategy/1-2-5-create-organizational-design", step: "perform-organization-redesign-workshops", kind: "test", run: someoneBesidesTheFounders };
