import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { nonFounders, readRecord } from "../../../../../engine/workflow-facts.ts";
import type { TeamPlan } from "../../../../../records/types/records.d.ts";

/** Two or more people besides the founders, or a lead role in the team plan, so there is somebody to lead. */
export const someoneToLead = Effect.fn("someoneToLead")(function* (ctx: StepContext) {
  const others = yield* nonFounders(ctx.dir);
  if (others.length >= 2) return { holds: true, why: `${others.length} people besides the founders: ${others.map((p) => p.id).join(", ")}` };
  const plan = (yield* readRecord<TeamPlan>(ctx.dir, "people/team-plan.json")) ?? (yield* readRecord<TeamPlan>(ctx.dir, "operations/team-plan.json"));
  const leads = (plan?.roles ?? []).filter((r) => r.id.endsWith("-lead"));
  if (leads.length) return { holds: true, why: `the team plan holds ${leads.length} lead role${leads.length === 1 ? "" : "s"}: ${leads.map((r) => `${r.id} (${r.status})`).join(", ")}` };
  return { holds: false, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders and no lead role in the team plan` };
});

/** Whether element 7.1.2.4 has somebody to lead. Its process keeps the rule as `unplaced` and does not run it: the specification asks the question with one person here too. */
export const developLeadershipProgramsRule: CodeStep = { element: "7.1.2.4", from: "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", step: "develop-leadership-programs", kind: "test", run: someoneToLead };
