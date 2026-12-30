// supply-chain 4.4.1 "Provide logistics governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_4_1 } from "./element.ts";
import { create } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { communicateOutsourcingNeedsRule } from "./4.4.1.3-communicate-outsourcing-needs/communicate-outsourcing-needs.ts";
import { defineKeyPerformanceMeasuresRule } from "./4.4.1.6-define-key-performance-measures/define-key-performance-measures.ts";
import { raises } from "../../raise.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e4_4_1, {
  title: "Provide logistics governance",
  activities: {
    "4.4.1.1": activity({
      title: "Translate customer service requirements into logistics requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.2": activity({
      title: "Design logistics network",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.3": activity({
      title: "Communicate outsourcing needs",
      ...raises("4.4.1.3", "Ask for a supplier for each requirement nobody has been given", create(Request, "id", { ids: ["wants-supplier--procurement-plan--"] }), [ProcurementPlan], communicateOutsourcingNeedsRule),
    }),
    "4.4.1.4": activity({
      title: "Develop and maintain delivery service policy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.5": activity({
      title: "Optimize transportation schedules and costs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.1.6": activity({
      title: "Define key performance measures",
      ...raises("4.4.1.6", "Ask for each logistics measure the business does not have", create(Request, "id", { ids: ["wants-metric--metric--delivered-on-time", "wants-metric--metric--delivered-in-full", "wants-metric--metric--transport-cost-per-unit"] }), [ProcurementPlan, Metric], defineKeyPerformanceMeasuresRule),
    }),
    "4.4.1.7": activity({
      title: "Define reverse logistics strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
});
