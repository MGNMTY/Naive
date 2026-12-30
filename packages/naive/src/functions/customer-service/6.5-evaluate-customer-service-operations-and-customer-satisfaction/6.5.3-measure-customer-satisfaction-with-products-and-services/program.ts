// customer-service 6.5.3 "Measure customer satisfaction with products and services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_3 } from "./element.ts";
import { activity, asWhen, changed, process, reaches, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { keeps, raises } from "../../activity-tasks.ts";
import { opensOn, settled } from "../monthly-measures.ts";
import { PRODUCT_SATISFACTION, productReadings } from "./6.5.3.4-analyze-product-and-service-satisfaction-data-and-identify-improvement-opportunities/product-satisfaction.ts";
import { figureGone, productFeedback } from "./6.5.3.5-provide-feedback-and-insights-to-appropriate-teams-product-design-development-marketing-manufacturing/product-feedback.ts";
import { moreThanOneChannel } from "./6.5.3.3-solicit-customer-feedback-on-cross-channel-experience/more-than-one-channel.ts";

export const program = process(e6_5_3, {
  title: "Measure customer satisfaction with products and services",
  activities: {
    "6.5.3.1": activity({
      title: "Gather and solicit post-sale customer feedback on products and services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.3.2": activity({
      title: "Solicit post-sale customer feedback on ad effectiveness",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.3.3": activity({
      title: "Solicit customer feedback on cross-channel experience",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(moreThanOneChannel)],
      tasks: {},
    }),
    "6.5.3.4": activity({
      title: "Analyze product and service satisfaction data and identify improvement opportunities",
      entry: opensOn({ needs: [SurveyResponse, Metric], measures: [PRODUCT_SATISFACTION] }),
      exit: settled("last month's score of each product is read", MetricReading, [SurveyResponse, Metric], productReadings, "nobody gave a product a score last month"),
      tasks: {
        ...keeps("6.5.3.4", { measure: PRODUCT_SATISFACTION, title: "Read how customers scored each product", reads: [SurveyResponse, Metric], due: productReadings }),
      },
    }),
    "6.5.3.5": activity({
      title: "Provide feedback and insights to appropriate teams (product design/development, marketing, manufacturing)",
      entry: opensOn({ needs: [MetricReading, Metric], measures: [PRODUCT_SATISFACTION], left: { type: Request, gone: figureGone } }),
      exit: settled("each product whose score is past its line has its request", Request, [MetricReading, Metric, SurveyResponse], productFeedback, "no product's score is past a line, so nothing is asked of any"),
      tasks: {
        ...raises("6.5.3.5", { title: "Pass on what customers said of a product", reads: [MetricReading, Metric], mayRead: [SurveyResponse], due: productFeedback, gone: figureGone }),
      },
    }),
  },
  triggers: [
    { kind: "request" },
    { kind: "schedule", every: "monthly" },
    changed(SurveyResponse, ["answered_at", "answers", "product"]),
    changed(Metric, ["bands", "status", "target"], { ids: [PRODUCT_SATISFACTION] }),
    reaches(MetricReading, "created", { metric: [PRODUCT_SATISFACTION] }, [`${PRODUCT_SATISFACTION}-`]),
  ],
});
