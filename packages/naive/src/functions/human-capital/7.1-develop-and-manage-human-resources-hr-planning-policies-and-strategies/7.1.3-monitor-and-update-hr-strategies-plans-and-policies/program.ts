// human-capital 7.1.3 "Monitor and update HR strategies, plans, and policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_1_3 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1, E7_1_3_3 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { needs } from "../../writes-one-record.ts";
import { StakeholderUpdate } from "../../../../records/types/stakeholder-update.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

export const program = process(e7_1_3, {
  title: "Monitor and update HR strategies, plans, and policies",
  activities: {
    "7.1.3.1": activity({
      title: "Measure realization of HR objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.3.2": activity({
      title: "Measure contribution of HR to business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.3.3": asksFor(E7_1_3_3, {
      title: "Communicate HR plans and provide updates to stakeholders", wants: StakeholderUpdate, which: "plan-for-people",
      from: [needs(TeamPlan)],
      told: "Ask for an update on how the plan for people is going. In `about`, say which roles in the team plan are filled, which are open and which are only planned, and for each open one the plan's own reason for it and what goes wrong while it stays open, where the plan says so. Then say who should hear it: those whose work or decisions one of these roles touches, as far as the plan shows it. Say that the plan does not name who has to be told. Promise no date the plan does not hold.",
    }),
    "7.1.3.4": activity({
      title: "Review and revise HR plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "quarterly" }, { kind: "request" }, changed(TeamPlan, ["roles"])],
  requires: { meetings: [E7_1_1] },
});
