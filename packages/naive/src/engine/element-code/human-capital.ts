// The hand-written code steps of human-capital's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (human-capital-test.ts tests them).
//
// Nothing here writes a record. Each one is a test a step to consider carries, and it reads the people record, the
// founder records and the team plan through packages/naive/src/engine/workflow-facts.ts.

import { Effect } from "effect";
import type { TeamPlan } from "../../records/types/records.d.ts";
import { nonFounders, peopleOf, readRecord } from "../workflow-facts.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

// From the workflow human-capital/7-1-1-develop-human-resources-strategy.

/** Somebody besides the founders works on the venture, so there is somebody to tell. */
export const someoneBesidesTheFounders = Effect.fn("someoneBesidesTheFounders")(function* (ctx: StepContext) {
  const others = yield* nonFounders(ctx.dir);
  if (others.length) return { holds: true, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders: ${others.map((p) => `${p.id} (${p.role})`).join(", ")}` };
  const people = yield* peopleOf(ctx.dir);
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"} and every one of them is a founder` };
});

// From the workflow human-capital/7-1-2-develop-and-implement-workforce-planning-policies. Its test of somebody
// besides the founders is the same rule as the one above, named here after the step that asks it so the two names
// do not clash.

/** Somebody besides the founders works on the venture, so there is somebody to develop. */
export const designTalentDevelopmentProgram = Effect.fn("designTalentDevelopmentProgram")(function* (ctx: StepContext) {
  const others = yield* nonFounders(ctx.dir);
  if (others.length) return { holds: true, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders: ${others.map((p) => `${p.id} (${p.role})`).join(", ")}` };
  const people = yield* peopleOf(ctx.dir);
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"} and every one of them is a founder` };
});

/** Two or more people besides the founders, or a lead role in the team plan, so there is somebody to lead. */
export const someoneToLead = Effect.fn("someoneToLead")(function* (ctx: StepContext) {
  const others = yield* nonFounders(ctx.dir);
  if (others.length >= 2) return { holds: true, why: `${others.length} people besides the founders: ${others.map((p) => p.id).join(", ")}` };
  const plan = (yield* readRecord<TeamPlan>(ctx.dir, "people/team-plan.json")) ?? (yield* readRecord<TeamPlan>(ctx.dir, "operations/team-plan.json"));
  const leads = (plan?.roles ?? []).filter((r) => r.id.endsWith("-lead"));
  if (leads.length) return { holds: true, why: `the team plan holds ${leads.length} lead role${leads.length === 1 ? "" : "s"}: ${leads.map((r) => `${r.id} (${r.status})`).join(", ")}` };
  return { holds: false, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders and no lead role in the team plan` };
});

/** More than two people, so some of them may be doing similar work. */
export const moreThanTwoPeople = Effect.fn("moreThanTwoPeople")(function* (ctx: StepContext) {
  const people = yield* peopleOf(ctx.dir);
  if (people.length > 2) return { holds: true, why: `the venture records ${people.length} people: ${people.map((p) => p.id).join(", ")}` };
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"}, so no two of them are a job family` };
});

/** One entry per step of human-capital's old workflows that carried a test. None carried a body. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "7.1.1.7", from: "human-capital/7-1-1-develop-human-resources-strategy", step: "communicate-hr-strategies", kind: "test", run: someoneBesidesTheFounders },
  { element: "7.1.2.4", from: "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", step: "develop-leadership-programs", kind: "test", run: someoneToLead },
  { element: "7.1.2.8", from: "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", step: "design-talent-development-program", kind: "test", run: designTalentDevelopmentProgram },
  { element: "7.1.2.15", from: "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", step: "manage-job-families", kind: "test", run: moreThanTwoPeople },
];
