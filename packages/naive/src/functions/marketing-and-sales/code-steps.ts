// Every hand-written rule of marketing and sales, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { identifyMarketSegmentsRule } from "./3.1-understand-markets-customers-and-capabilities/3.1.1-perform-customer-and-market-intelligence-analysis/3.1.1.2-identify-market-segments/enough-to-group.ts";
import { orchestrateSeamlessCustomerExperienceAcrossSupportedChannelsRule } from "./3.2-develop-marketing-strategy/3.2.4-define-and-manage-channel-strategy/3.2.4.7-orchestrate-seamless-customer-experience-across-supported-channels/more-than-one-channel.ts";
import { gatherCurrentAndHistoricOrderInformationRule } from "./3.4-develop-sales-strategy/3.4.1-develop-sales-forecast/3.4.1.1-gather-current-and-historic-order-information/order-information.ts";
import { calculateProductMarketShareRule } from "./3.4-develop-sales-strategy/3.4.3-establish-overall-sales-budgets/3.4.3.1-calculate-product-market-share/serviceable-market-known.ts";
import { listWhatTheRecordsCanCountRule } from "./3.4-develop-sales-strategy/3.4.5-establish-customer-management-measures/what-the-records-can-count.ts";
import { askPipelineRule } from "./3.5-develop-and-manage-sales-plans/3.5.1-manage-leads-opportunities/3.5.1.2-identify-receive-leads-opportunities/selling-already.ts";
import { askCustomersRule } from "./a-customer-exists.ts";
import { countResponsesRule } from "./count-responses.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  identifyMarketSegmentsRule,
  orchestrateSeamlessCustomerExperienceAcrossSupportedChannelsRule,
  gatherCurrentAndHistoricOrderInformationRule,
  calculateProductMarketShareRule,
  listWhatTheRecordsCanCountRule,
  countResponsesRule,
  askCustomersRule,
  askPipelineRule,
];
