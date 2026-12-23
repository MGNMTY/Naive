// marketing-and-sales 3.1.1 "Perform customer and market intelligence analysis". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_1_1 } from "../../pcf/p3-1-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/marketing-and-sales.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../records/types/product.record.ts";

export const program = process(e3_1_1, {
  title: "Perform customer and market intelligence analysis",
  activities: {
    "3.1.1.1": activity({
      title: "Conduct customer and market research",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.1.1.1.1": task.hole("Understand consumer needs and historical behaviors", "not written yet"),
        "3.1.1.1.2": task.hole("Predict customer purchasing behavior", "not written yet"),
        "3.1.1.1.N1": task.hole("Learn who the venture sells to and where each sale stands", "intake carried from marketing-and-sales/intake; tasks not written yet"),
      },
    }),
    "3.1.1.2": activity({
      title: "Identify market segments",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "marketing-and-sales/3-1-1-perform-customer-and-market-intelligence-analysis", "identify-market-segments", "test"))],
      tasks: {
        "3.1.1.2.1": task.hole("Determine market share gain/loss", "not written yet"),
      },
    }),
    "3.1.1.3": activity({
      title: "Analyze market and industry trends",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.1.1.4": activity({
      title: "Analyze competing organizations, competitive/substitute products/services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.1.1.5": activity({
      title: "Evaluate existing products/services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.1.1.6": activity({
      title: "Assess internal and external business environment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  requires: { records: [Icp, Product] },
  writes: [Customer, DecisionRecord, MarketingBrand, Handoff, Opportunity],
});
