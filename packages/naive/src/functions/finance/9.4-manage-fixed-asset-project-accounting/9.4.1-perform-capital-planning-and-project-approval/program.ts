// finance 9.4.1 "Perform capital planning and project approval". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
// Large spending is put to a person as a question with its reasons, and what a project is worth is worked out beside it (EE-543).

import { e9_4_1 } from "./element.ts";
import { activity, allOf, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { askedAndSaid, asksInCode, opensToAsk } from "../../asks-for-records.ts";
import { saysFigures } from "../../figures-and-words.ts";
import { ask, askAgain } from "../../open-questions.ts";
import { investing, leftAfterApproval, projectsToOpen, questionsPut, withinTheLimit } from "./9.4.1.3-review-and-approve-capital-projects-and-fixed-asset-acquisitions/investment-questions.ts";
import { besideTheCase, projectCase, projectsToJudge } from "./9.4.1.4-conduct-financial-justification-for-project-approval/project-case.ts";

const REASONS = "The question is whether the business should put the money into the project. Give the reasons a person needs to answer it, for and against, and nothing else: code writes the question, the options and what is promised. Each reason is one plain sentence in claim, with its kind: for when it speaks for spending the money, against when it speaks against, and context when it is a rule or a fact that does neither. Give one reason for each record listed under 'what a reason may cite, and what it has to say' that has a figure, and write the figure as it stands there. Say it is against when the money set aside is less than the project asks for, or when the income expected is less than its cost. When nobody has made a forecast, or no budget sets money aside, say so as a reason against and cite the project. In citations put the ref of each record the reason rests on, exactly as it is listed. Never invent a figure, a benefit, a rule or a record, never add figures up yourself, and never say which answer to give.";
/** What the model is asked. It writes only the reasons. The question, the options, the day, what is promised and the state are code's, and the answer is a person's. */
export const prompts = {
  putQuestion: { id: "putQuestion", text: `Read the project, its forecast, the budget and the policy. Write reasons for one new question. ${REASONS}` },
  putQuestionAgain: { id: "putQuestionAgain", text: `Read the project, its forecast, the budget and the policy. One of them changed after the question was put, and nobody has answered it yet. Write reasons anew, from what the records say now. ${REASONS}` },
} as const;

export const program = process(e9_4_1, {
  title: "Perform capital planning and project approval",
  activities: {
    "9.4.1.1": activity({
      title: "Develop capital investment policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.1.2": activity({
      title: "Develop and approve capital expenditure plans and budgets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.4.1.3": activity({
      title: "Review and approve capital projects and fixed-asset acquisitions",
      entry: opensToAsk(projectsToOpen),
      exit: allOf(questionsPut, askedAndSaid(projectsToOpen, leftAfterApproval, withinTheLimit)),
      tasks: {
        "9.4.1.3.N1": ask(investing, "Put the question of each large project", prompts.putQuestion),
        "9.4.1.3.N2": askAgain(investing, "Bring each open question up to date", prompts.putQuestionAgain),
        ...asksInCode(projectsToOpen, "Ask for each approved project to be opened", 3),
      },
    }),
    "9.4.1.4": activity({
      title: "Conduct financial justification for project approval",
      entry: projectsToJudge,
      exit: saysFigures("what each proposed project is worth is said", [Project, Forecast, Policy, Risk], projectCase, besideTheCase),
      tasks: {},
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: 1.1.3 reads the budget this process writes, 1.1.4
  // reads what 1.1.3 writes, and this process reads the requests of 1.1.4, so each would start the next (check-programs, B15 AE-1).
  // Daily, because a project waits for its answer.
  triggers: [{ kind: "schedule", every: "daily" }],
  requires: { meetings: [E9_1_1] },
  writes: [Budget],
});
