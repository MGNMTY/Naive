// Every hand-written rule of the 13 functions in one list, so check-programs can hold that each one is attached to
// exactly one program. Each rule is in the folder of the element it serves. The engine imports none of them.

import type { CodeStep } from "../engine/program/code.ts";
import { CODE_STEPS as strategy } from "./strategy/code-steps.ts";
import { CODE_STEPS as products } from "./products/code-steps.ts";
import { CODE_STEPS as marketingAndSales } from "./marketing-and-sales/code-steps.ts";
import { CODE_STEPS as supplyChain } from "./supply-chain/code-steps.ts";
import { CODE_STEPS as serviceDelivery } from "./service-delivery/code-steps.ts";
import { CODE_STEPS as customerService } from "./customer-service/code-steps.ts";
import { CODE_STEPS as humanCapital } from "./human-capital/code-steps.ts";
import { CODE_STEPS as it } from "./it/code-steps.ts";
import { CODE_STEPS as finance } from "./finance/code-steps.ts";
import { CODE_STEPS as assets } from "./assets/code-steps.ts";
import { CODE_STEPS as riskAndCompliance } from "./risk-and-compliance/code-steps.ts";
import { CODE_STEPS as externalRelationships } from "./external-relationships/code-steps.ts";
import { CODE_STEPS as capabilities } from "./capabilities/code-steps.ts";

/** Every hand-written rule, by function in APQC's order. */
export const ALL_CODE_STEPS: readonly CodeStep[] = [
  ...strategy, ...products, ...marketingAndSales, ...supplyChain, ...serviceDelivery, ...customerService, ...humanCapital,
  ...it, ...finance, ...assets, ...riskAndCompliance, ...externalRelationships, ...capabilities,
];
