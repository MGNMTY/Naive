// Every hand-written rule of the 13 functions in one list, so check-programs can hold that each one is attached to
// exactly one program. Customer service keeps its rules in its own element folders; the other twelve are still in
// packages/naive/src/engine/element-code/ until each function is merged. The engine imports none of them.

import type { CodeStep } from "../engine/program/code.ts";
import { CODE_STEPS as strategy } from "../engine/element-code/strategy.ts";
import { CODE_STEPS as products } from "../engine/element-code/products.ts";
import { CODE_STEPS as marketingAndSales } from "../engine/element-code/marketing-and-sales.ts";
import { CODE_STEPS as supplyChain } from "../engine/element-code/supply-chain.ts";
import { CODE_STEPS as serviceDelivery } from "../engine/element-code/service-delivery.ts";
import { CODE_STEPS as customerService } from "./customer-service/code-steps.ts";
import { CODE_STEPS as humanCapital } from "../engine/element-code/human-capital.ts";
import { CODE_STEPS as it } from "../engine/element-code/it.ts";
import { CODE_STEPS as finance } from "../engine/element-code/finance.ts";
import { CODE_STEPS as assets } from "../engine/element-code/assets.ts";
import { CODE_STEPS as riskAndCompliance } from "../engine/element-code/risk-and-compliance.ts";
import { CODE_STEPS as externalRelationships } from "../engine/element-code/external-relationships.ts";
import { CODE_STEPS as capabilities } from "../engine/element-code/capabilities.ts";

/** Every hand-written rule, by function in APQC's order. */
export const ALL_CODE_STEPS: readonly CodeStep[] = [
  ...strategy, ...products, ...marketingAndSales, ...supplyChain, ...serviceDelivery, ...customerService, ...humanCapital,
  ...it, ...finance, ...assets, ...riskAndCompliance, ...externalRelationships, ...capabilities,
];
