// human-capital 7.1.1 "Develop human resources strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_1_1 } from "./element.ts";
import { communicateHrStrategiesRule } from "./7.1.1.7-communicate-hr-strategies/someone-besides-the-founders.ts";
import { activity, asWhen, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { Founder } from "../../../../records/types/founder.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E7_1_1_5, E7_1_1_6, E7_1_1_8 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { goalInForce, lineOfMoney } from "../../good-enough.ts";
import { helps, needs } from "../../writes-one-record.ts";

export const program = process(e7_1_1, {
  title: "Develop human resources strategy",
  activities: {
    "7.1.1.1": activity({
      title: "Identify strategic HR needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.1.1.1.N1": task.hole("Learn who works on the venture", "intake carried from human-capital/intake; tasks not written yet"),
      },
    }),
    "7.1.1.2": activity({
      title: "Define HR and business function roles and accountability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.3": activity({
      title: "Determine HR function roles and structure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.4": activity({
      title: "Determine HR delivery model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.5": asksFor(E7_1_1_5, {
      title: "Determine HR costs", wants: Budget, which: "planned-roles",
      from: [needs(TeamPlan), helps(Budget, lineOfMoney)],
      told: "Ask Finance for budget lines for the roles in the team plan. In `about`, say what each planned role is expected to cost and from which month, going through the roles one by one. Where a budget already carries a role, say so, so its cost is not asked for twice.",
    }),
    "7.1.1.6": asksFor(E7_1_1_6, {
      title: "Establish HR measures", wants: Metric, which: "work-on-people",
      from: [needs(Goal, goalInForce), needs(TeamPlan)],
      told: "Ask for one measure of the work on people. In `about`, name the goal it serves in the goal's own words, what about the planned roles would show that the work helps that goal, and what would be counted.",
    }),
    "7.1.1.7": activity({
      title: "Communicate HR strategies",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(communicateHrStrategiesRule)],
      tasks: {},
    }),
    "7.1.1.8": asksFor(E7_1_1_8, {
      title: "Develop strategy for HR systems/technologies/tools", wants: Connection, about: TeamPlan, which: "team-plan-tool-for-people",
      from: [needs(TeamPlan), helps(Constraints, { says: "something the business must not do", good: (c) => c.must_not.length > 0 })],
      told: "Ask for the connection of a tool the work on people needs. In `about`, say what the tool has to do for the roles in the team plan and what it has to hold, and name what the business must not do that the tool has to respect. Name no product.",
    }),
    "7.1.1.9": activity({
      title: "Manage employer branding",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.10": activity({
      title: "Design the employee experience",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  behind: true,
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }, changed(TeamPlan, ["roles"]), changed(Budget, ["lines"]), changed(Goal, ["statement", "status"]), changed(Constraints, ["must_not"])],
  writes: [People, Founder],
});
