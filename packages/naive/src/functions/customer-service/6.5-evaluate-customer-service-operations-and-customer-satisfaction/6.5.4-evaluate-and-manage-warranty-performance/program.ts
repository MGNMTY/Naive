// customer-service 6.5.4 "Evaluate and manage warranty performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_4 } from "./element.ts";
import { activity, allOf, changed, process, reaches, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { keeps, opens } from "../../activity-tasks.ts";
import { opensOn, settled } from "../monthly-measures.ts";
import { APPROVED, approvedReadings, claimReadings, CLAIMS } from "./6.5.4.2-monitor-and-report-on-warranty-management-metrics/warranty-figures.ts";
import { claimQuestions, figureGone } from "./6.5.4.3-identify-improvement-opportunities/warranty-handling.ts";
import { groundsGone, unusedWarranties } from "./6.5.4.4-identify-opportunities-to-eliminate-warranty-waste/unused-warranties.ts";

export const program = process(e6_5_4, {
  title: "Evaluate and manage warranty performance",
  activities: {
    "6.5.4.1": activity({
      title: "Measure customer satisfaction with warranty handling and resolution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.4.2": activity({
      title: "Monitor and report on warranty management metrics",
      entry: opensOn({ needs: [Metric], measures: [APPROVED, CLAIMS] }),
      exit: allOf(
        settled("last month's share of claims approved is read", MetricReading, [Metric, DecisionRecord], approvedReadings, "no claim was decided last month, or its measure is not in use"),
        settled("last month's claims on each product sold are read", MetricReading, [Metric, SupportCase, SalesOrder], claimReadings, "no product was sold, a claim names no product, or the measure is not in use"),
      ),
      tasks: {
        ...keeps("6.5.4.2", { measure: APPROVED, title: "Read the share of claims approved", reads: [Metric], mayRead: [DecisionRecord], due: approvedReadings }),
        ...keeps("6.5.4.2", { measure: CLAIMS, title: "Read the claims on each product sold", reads: [Metric], mayRead: [SupportCase, SalesOrder], due: claimReadings, first: 2 }),
      },
    }),
    "6.5.4.3": activity({
      title: "Identify improvement opportunities",
      entry: opensOn({ needs: [MetricReading, Metric], measures: [APPROVED], left: { type: DecisionRecord, gone: figureGone } }),
      exit: settled("a share past its line is put to a person", DecisionRecord, [MetricReading, Metric], claimQuestions, "the share approved is not past a line, so nobody is asked anything"),
      tasks: {
        ...opens("6.5.4.3", { named: "warranty-handling-", title: "Ask what to change about how claims are handled", reads: [MetricReading, Metric], due: claimQuestions, gone: figureGone }),
      },
    }),
    "6.5.4.4": activity({
      title: "Identify opportunities to eliminate warranty waste",
      entry: opensOn({ needs: [MetricReading, Product], left: { type: DecisionRecord, gone: groundsGone } }),
      exit: settled("each warranty nobody claims on is put to a person", DecisionRecord, [MetricReading, Product], unusedWarranties, "no product on sale has a figure of no claims"),
      tasks: {
        ...opens("6.5.4.4", { named: "warranty-waste-", title: "Ask whether to go on offering a warranty nobody claims on", reads: [MetricReading, Product], due: unusedWarranties, gone: groundsGone }),
      },
    }),
    "6.5.4.5": activity({
      title: "Investigate fraudulent claims",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [
    { kind: "request" },
    { kind: "schedule", every: "monthly" },
    changed(DecisionRecord, ["answer", "decided_at", "status"]),
    changed(SupportCase, ["opened", "product", "reason"]),
    changed(SalesOrder, ["issue_date", "lines", "status"]),
    changed(Metric, ["bands", "status", "target"], { ids: [APPROVED, CLAIMS] }),
    changed(Product, ["name", "status"]),
    reaches(MetricReading, "created", { metric: [APPROVED, CLAIMS] }, [`${APPROVED}-`, `${CLAIMS}-`]),
  ],
});
