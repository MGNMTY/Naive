// customer-service 6.5.2 "Measure customer satisfaction with customer- complaint handling and resolution". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_2 } from "./element.ts";
import { activity, allOf, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { own } from "../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { keeps, opens } from "../../activity-tasks.ts";
import { opensOn, settled } from "../monthly-measures.ts";
import { COMPLAINTS, complaintReadings } from "./6.5.2.2-analyze-customer-complaint-data-and-identify-improvement-opportunities/complaint-satisfaction.ts";
import { BY_REASON, commonComplaints, reasonReadings } from "./6.5.2.3-identify-common-customer-complaints/common-complaints.ts";

export const program = process(e6_5_2, {
  title: "Measure customer satisfaction with customer- complaint handling and resolution",
  activities: {
    "6.5.2.1": activity({
      title: "Solicit customer feedback on complaint handling and resolution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.2.2": activity({
      title: "Analyze customer complaint data and identify improvement opportunities",
      entry: opensOn({ needs: [SupportCase, SurveyResponse, Metric], measures: [COMPLAINTS] }),
      exit: settled("last month's score is read", MetricReading, [SupportCase, SurveyResponse, Metric], complaintReadings, "nobody who complained gave a score last month"),
      tasks: {
        ...keeps("6.5.2.2", { measure: COMPLAINTS, title: "Read how customers scored what was done about their complaint", reads: [SupportCase, SurveyResponse, Metric], due: complaintReadings }),
      },
    }),
    "6.5.2.3": activity({
      title: "Identify common customer complaints",
      entry: opensOn({ needs: [SupportCase, Metric], measures: [BY_REASON] }),
      exit: allOf(
        settled("last month's complaints are counted by reason", MetricReading, [SupportCase, Metric], reasonReadings, "no complaint with a reason came last month"),
        settled("each common complaint is put to a person", DecisionRecord, [SupportCase, Metric, MetricReading], commonComplaints, "no reason is shared by as many complaints as the measure asks for"),
      ),
      tasks: {
        ...keeps("6.5.2.3", { measure: BY_REASON, title: "Count last month's complaints by reason", reads: [SupportCase, Metric], due: reasonReadings }),
        ...opens("6.5.2.3", { named: "common-complaint-", title: "Ask what to do about a complaint that keeps coming", reads: [SupportCase, Metric], mayRead: [own(MetricReading, [`${BY_REASON}-`]), own(DecisionRecord, ["common-complaint-"])], due: commonComplaints, first: 2 }),
      },
    }),
  },
  triggers: [
    { kind: "request" },
    { kind: "schedule", every: "monthly" },
    changed(SupportCase, ["kind", "opened", "reason"]),
    changed(SurveyResponse, ["answered_at", "answers", "case"]),
    changed(Metric, ["min_count", "status"], { ids: [COMPLAINTS, BY_REASON] }),
  ],
});
