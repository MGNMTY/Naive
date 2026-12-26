// human-capital 7.2.2 "Recruit/Source candidates". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_2_2 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E7_1_1, E7_2_2_4, E7_2_2_5 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { lineOfMoney } from "../../good-enough.ts";
import { helps, needs } from "../../writes-one-record.ts";

export const program = process(e7_2_2, {
  title: "Recruit/Source candidates",
  activities: {
    "7.2.2.1": activity({
      title: "Determine recruitment methods and channels",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.2": activity({
      title: "Perform recruiting activities/events",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.3": activity({
      title: "Develop and maintain candidate pool",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.4": asksFor(E7_2_2_4, {
      title: "Manage recruitment vendors", wants: Supplier, which: "finds-candidates",
      from: [needs(TeamPlan, { says: "a role nobody fills yet", good: (p) => p.roles.some((r) => r.status !== "filled") }), helps(Budget, lineOfMoney)],
      told: "Ask Supply Chain for a firm that finds candidates. In `about`, go through the roles in the team plan that nobody fills yet and that a person is to hold. For each, say why the business needs it and by when, in the plan's own words. Then say on what terms the firm would work: what it has to deliver, and what the budget has for finding people. Where no budget line covers it, say that the money is not set. Leave out the roles that are filled and the roles an agent is to hold. Name no firm, and suggest no fee of your own.",
    }),
    "7.2.2.5": asksFor(E7_2_2_5, {
      title: "Manage employee referral programs", wants: Policy, which: "referrals",
      from: [needs(People), helps(Budget, lineOfMoney)],
      told: "Ask Risk and Compliance for the rule on putting somebody forward for a job here. In `about`, say which roles the people here hold, since they are the ones who would put somebody forward. Then say what the rule has to settle: who may put somebody forward and how, what happens when the person who does so also has a say in who is hired, and what is given for it and when. Say what the budget has for that, and where no line covers it, say that the money is not set. Leave the reward for a person to decide, and suggest no amount. Name roles and not people.",
    }),
    "7.2.2.6": activity({
      title: "Manage recruitment channels",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(TeamPlan, ["roles"]), changed(Budget, ["lines"]), changed(People, ["people"])],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
