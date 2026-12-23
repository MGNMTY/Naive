// marketing-and-sales 3.5.3 "Develop and manage sales proposals, bids, and quotes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_3 } from "../../pcf/p3-5-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";

export const program = process(e3_5_3, {
  title: "Develop and manage sales proposals, bids, and quotes",
  activities: {
    "3.5.3.1": activity({
      title: "Receive Request For Proposal (RFP)/Request For Quote (RFQ)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.2": activity({
      title: "Refine customer requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.3": activity({
      title: "Review RFP/RFQ request",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.4": activity({
      title: "Perform competitive analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.5": activity({
      title: "Validate with strategy/business plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.6": activity({
      title: "Understand customer business and requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.7": activity({
      title: "Develop solution and delivery approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.8": activity({
      title: "Identify staffing requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.9": activity({
      title: "Develop pricing and scheduling estimates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.10": activity({
      title: "Conduct profitability analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.11": activity({
      title: "Manage internal reviews",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.12": activity({
      title: "Manage internal approvals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.13": activity({
      title: "Submit/present bid/proposal/quote to customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.14": activity({
      title: "Revise bid/proposal/quote",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.15": activity({
      title: "Manage notification outcome",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, DecisionRecord, Handoff, Opportunity],
});
