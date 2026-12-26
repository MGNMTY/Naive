// marketing-and-sales 3.5.3 "Develop and manage sales proposals, bids, and quotes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_3 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { whetherToBid } from "./3.5.3.3-review-rfp-rfq-request/whether-to-bid.ts";
import { againstOurPlans } from "./3.5.3.5-validate-with-strategy-business-plans/against-our-plans.ts";
import { askForAnOffer } from "./3.5.3.7-develop-solution-and-delivery-approach/ask-for-an-offer.ts";
import { askForPeople } from "./3.5.3.8-identify-staffing-requirements/ask-for-people.ts";
import { whetherItPays } from "./3.5.3.10-conduct-profitability-analysis/whether-it-pays.ts";
import { reviewTheQuote } from "./3.5.3.11-manage-internal-reviews/review-the-quote.ts";
import { putToWhoeverDecides } from "./3.5.3.12-manage-internal-approvals/put-to-whoever-decides.ts";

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
    "3.5.3.3": whetherToBid,
    "3.5.3.4": activity({
      title: "Perform competitive analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.5": againstOurPlans,
    "3.5.3.6": activity({
      title: "Understand customer business and requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.7": askForAnOffer,
    "3.5.3.8": askForPeople,
    "3.5.3.9": activity({
      title: "Develop pricing and scheduling estimates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.3.10": whetherItPays,
    "3.5.3.11": reviewTheQuote,
    "3.5.3.12": putToWhoeverDecides,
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
  writes: [Customer, Handoff, Opportunity],
});
