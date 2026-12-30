// customer-service 6.5.1 "Measure customer satisfaction with customer problems, requests, and inquiries handling". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_1 } from "./element.ts";
import { activity, allOf, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { keeps, opens, raises } from "../../activity-tasks.ts";
import { opensOn, settled } from "../monthly-measures.ts";
import { HANDLING, handlingQuestions, handlingReadings, IMPROVE } from "./6.5.1.2-analyze-customer-service-data-and-identify-improvement-opportunities/handling-satisfaction.ts";
import { productAsks, yesGone } from "./6.5.1.3-provide-customer-feedback-to-product-management-on-customer-service-experience/product-asks.ts";
import { measureContacts } from "./6.5.1.2-analyze-customer-service-data-and-identify-improvement-opportunities/measure-contacts.ts";

const HANDLING_INPUTS = [SupportCase, SurveyResponse, Metric] as const;

export const program = process(e6_5_1, {
  title: "Measure customer satisfaction with customer problems, requests, and inquiries handling",
  activities: {
    "6.5.1.1": activity({
      title: "Solicit customer feedback on customer service experience",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.1.2": activity({
      title: "Analyze customer service data and identify improvement opportunities",
      entry: opensOn({ needs: HANDLING_INPUTS, measures: [HANDLING] }),
      exit: allOf(
        settled("last month's score is read", MetricReading, HANDLING_INPUTS, handlingReadings, "nobody gave the help they got a score last month"),
        settled("a score past its line is put to a person", DecisionRecord, [...HANDLING_INPUTS, MetricReading], handlingQuestions, "no score is past a line, so nobody is asked anything"),
      ),
      tasks: {
        "6.5.1.2.N1": task.code.rule("measure contacts", measureContacts),
        ...keeps("6.5.1.2", { measure: HANDLING, title: "Read how customers scored the help they got", reads: HANDLING_INPUTS, due: handlingReadings, first: 2 }),
        ...opens("6.5.1.2", { named: IMPROVE, title: "Ask what to change about the help", reads: HANDLING_INPUTS, mayRead: [MetricReading], due: handlingQuestions, first: 3 }),
      },
    }),
    "6.5.1.3": activity({
      title: "Provide customer feedback to product management on customer service experience",
      entry: opensOn({ needs: [DecisionRecord], left: { type: Request, gone: yesGone } }),
      exit: settled("each decision to change the product has its request", Request, [DecisionRecord, SupportCase], productAsks, "nobody has decided that the product should change"),
      tasks: {
        ...raises("6.5.1.3", { title: "Ask for the change to the product", reads: [DecisionRecord], mayRead: [SupportCase], due: productAsks, gone: yesGone }),
      },
    }),
  },
  triggers: [
    { kind: "schedule", every: "weekly" }, { kind: "request" },
    changed(SupportCase, ["kind", "product", "reason"]),
    changed(SurveyResponse, ["answered_at", "answers", "case"]),
    changed(Metric, ["bands", "status", "target"], { ids: [HANDLING] }),
    changed(DecisionRecord, ["answer", "status"]),
  ],
});
