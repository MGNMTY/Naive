// strategy 1.1.2 "Survey market and determine customer needs and wants". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_1_2 } from "../pcf/p1-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E1_1_1 } from "../pcf/handles.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../records/types/validation-solution.record.ts";

export const program = process(e1_1_2, {
  title: "Survey market and determine customer needs and wants",
  activities: {
    "1.1.2.1": activity({
      title: "Conduct qualitative/quantitative research and assessments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.2.2": activity({
      title: "Capture customer needs and wants",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.1.2.3": activity({
      title: "Assess customer needs and wants",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [PreRegistration] },
  writes: [DecisionRecord, PreRegistration, ValidationProblem, Handoff, Competitor, ValidationFeedback, ValidationInterview, ValidationPricing, ValidationSolution],
});
