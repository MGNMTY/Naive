// human-capital 7.1.2 "Develop and implement workforce planning, policies, and strategies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_1_2 } from "./element.ts";
import { developLeadershipProgramsRule } from "./7.1.2.4-develop-high-performers-leadership-programs/someone-to-lead.ts";
import { designTalentDevelopmentProgramRule } from "./7.1.2.8-design-talent-development-program/design-talent-development-program.ts";
import { manageJobFamiliesRule } from "./7.1.2.15-manage-job-families/more-than-two-people.ts";
import { activity, asWhen, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E7_1_1, E7_1_2_2, E7_1_2_4, E7_1_2_5, E7_1_2_7, E7_1_2_8, E7_1_2_9, E7_1_2_11, E7_1_2_12 } from "../../handles.ts";
import { asksFor, asksTheFounder } from "../../asks.ts";
import { goalInForce, lineOfMoney, policyInForce } from "../../good-enough.ts";
import { helps, needs } from "../../writes-one-record.ts";

export const program = process(e7_1_2, {
  title: "Develop and implement workforce planning, policies, and strategies",
  activities: {
    "7.1.2.1": activity({
      title: "Perform strategic workforce planning",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.1.2.1.1": task.hole("Develop and manage strategic workforce planning framework", "not written yet"),
        "7.1.2.1.2": task.hole("Perform business unit workforce planning", "not written yet"),
        "7.1.2.1.3": task.hole("Advise business in implementing strategic workforce planning", "not written yet"),
        "7.1.2.1.4": task.hole("Partner with the business to execute workforce plan", "not written yet"),
        "7.1.2.1.5": task.hole("Monitor and adjust strategic workforce plan", "not written yet"),
      },
    }),
    "7.1.2.2": asksTheFounder(E7_1_2_2, {
      title: "Develop total compensation and rewards strategy", id: "people-pay-and-rewards",
      question: "How should the business pay and reward the people who work here?",
      from: [needs(Goal, goalInForce), needs(TeamPlan), helps(Budget, lineOfMoney)],
      told: "Word the ways the business could pay and reward the people in its roles. Go by the roles in the team plan that a person fills or will fill, and leave out the ones an agent fills. Each option is one whole way: what is paid for the work itself, what is added for good results, and what is given to somebody who has to leave. Say how it serves the goal in force, in the goal's own words. Say what the budget lines for people allow, and name no wage or share that is not in a record.",
    }),
    "7.1.2.3": activity({
      title: "Develop succession plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.4": asksTheFounder(E7_1_2_4, {
      title: "Develop high performers/leadership programs", id: "people-recognition",
      question: "Which programs should reward strong work and good leadership?",
      from: [needs(Goal, goalInForce), needs(People), helps(Budget, lineOfMoney)],
      told: "Word the programs that could reward strong work and good leadership. For each, say what somebody has to do to be rewarded, in terms of the goal in force, which of the roles people hold here could take part, and what the reward is. Say from which budget line it would be paid, or that no line covers it. Speak of roles and not of persons, and do not say who works well or leads well, because no record shown says so.",
    }),
    "7.1.2.5": asksTheFounder(E7_1_2_5, {
      title: "Develop diversity, equity, and inclusion plan", id: "people-fair-chance",
      question: "What should the business do so that everybody has a fair chance here?",
      from: [needs(People), helps(Policy, policyInForce)],
      told: "Word what the business could do so that everybody has a fair chance to be hired, paid, heard and promoted here. For each option, say what would be done differently, and for which of the roles people hold here. Name by its title each approved policy that covers part of it already, so nothing is promised twice. Speak of roles and not of persons. Never state or guess anybody's sex, age, origin, belief, health or family, and give no count of them.",
    }),
    "7.1.2.6": activity({
      title: "Implement diversity, equity, and inclusion plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.7": asksTheFounder(E7_1_2_7, {
      title: "Design talent acquisition program", id: "people-recruiting",
      question: "How should the business find and hire the people it needs?",
      from: [needs(TeamPlan), helps(Budget, lineOfMoney)],
      told: "Word the ways the business could find and hire people. Go by the roles in the team plan that a person is to fill and that are open or planned, with the plan's own reason for each and the phase it is needed by. For each option, say where the business would look, how it would choose, and which of those roles it suits. Say what the budget lines for people allow. Where every role is filled, say so, and write about the next role that opens. Name no firm, website or candidate.",
    }),
    "7.1.2.8": activity({ ...asksTheFounder(E7_1_2_8, {
      title: "Design talent development program", id: "people-training",
      question: "Which training should the business give the people who work here?",
      from: [needs(TeamPlan), needs(People), helps(Budget, lineOfMoney)],
      told: "Word the training the business could give. Compare what the roles in the team plan are there to do with the roles and skills the people here have, and go by the differences. For each option, say what would be learned, which roles it is for, and whether it is learned on the job, in a course or from somebody here. Say what the budget lines allow. Where no skill is recorded for a role, say that it is not known what is missing there. Speak of roles and not of persons, and name no course or school.",
    }), when: [asWhen(designTalentDevelopmentProgramRule)] }),
    "7.1.2.9": asksTheFounder(E7_1_2_9, {
      title: "Develop other HR programs", id: "people-programs",
      question: "Which other programs for the people here are worth what they cost?",
      from: [needs(Goal, goalInForce), needs(People), helps(Budget, lineOfMoney)],
      told: "Word other programs that could support the people here at work or at home. Leave out pay, rewards for strong work, hiring, training and benefits, because the founder is asked about each of those on its own. For each option, say what the program does, which of the roles people hold here it is for, and how it helps the goal in force. Say from which budget line it would be paid, or that no line covers it. Do not say that anybody here has a problem or a need that no record shows.",
    }),
    "7.1.2.10": activity({
      title: "Develop HR policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.11": asksFor(E7_1_2_11, {
      title: "Administer HR policies", wants: Audit, which: "policy-in-practice",
      from: [needs(Policy, policyInForce), needs(People)],
      told: "Ask for an audit of whether daily practice follows one policy. Take one approved policy that binds the people who work here. Where several do, take the one whose review date comes first. In `about`, name the policy by its title, say which of its rules somebody can see being followed or broken in daily work, and which of the roles people hold here do that work. Ask to be told what does not follow the policy, and where an exception was needed. Do not say that a rule is broken, because that is what the audit finds out.",
    }),
    "7.1.2.12": asksTheFounder(E7_1_2_12, {
      title: "Plan employee benefits", id: "people-benefits",
      question: "Which benefits should the business offer, and what may they cost?",
      from: [needs(People), helps(Budget, lineOfMoney)],
      told: "Word the benefits the business could offer on top of pay, such as cover for illness, savings for old age or paid time off. Each option is one whole set of benefits. Say which of the roles people hold here would get it, and what it may cost at most by the budget lines for people. Where no budget line covers it, say that its cost is not known yet. Speak of roles and not of persons, name no insurer or provider, and do not say what the law requires, because no record shown says so.",
    }),
    "7.1.2.13": activity({
      title: "Develop workforce strategy models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.14": activity({
      title: "Implement workforce strategy models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.15": activity({
      title: "Manage job families",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(manageJobFamiliesRule)],
      tasks: {},
    }),
    "7.1.2.16": activity({
      title: "Develop and maintain job descriptions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(TeamPlan, ["roles"]), changed(People, ["people"]), changed(Budget, ["lines"]), changed(Goal, ["statement", "status"]), changed(Policy, ["title", "rules", "review_date", "status"])],
  unplaced: [developLeadershipProgramsRule],
  requires: { meetings: [E7_1_1] },
});
