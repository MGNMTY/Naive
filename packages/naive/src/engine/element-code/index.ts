// Every function's hand-written code steps in one list, and the lookup a program uses to attach one by the workflow
// and step it came from (plan row B4). A program names a code step by those two keys so the check that every code
// step is attached once (packages/naive/src/checks/check-programs.ts) can match the two sides.

import type { CodeStep } from "./types.ts";
import { CODE_STEPS as strategy } from "./strategy.ts";
import { CODE_STEPS as products } from "./products.ts";
import { CODE_STEPS as marketingAndSales } from "./marketing-and-sales.ts";
import { CODE_STEPS as supplyChain } from "./supply-chain.ts";
import { CODE_STEPS as serviceDelivery } from "./service-delivery.ts";
import { CODE_STEPS as customerService } from "./customer-service.ts";
import { CODE_STEPS as humanCapital } from "./human-capital.ts";
import { CODE_STEPS as it } from "./it.ts";
import { CODE_STEPS as finance } from "./finance.ts";
import { CODE_STEPS as assets } from "./assets.ts";
import { CODE_STEPS as riskAndCompliance } from "./risk-and-compliance.ts";
import { CODE_STEPS as externalRelationships } from "./external-relationships.ts";
import { CODE_STEPS as capabilities } from "./capabilities.ts";
import { Refused } from "../../core/effect/errors.ts";

/** Every hand-written code step, by function in APQC's order. */
export const ALL_CODE_STEPS: readonly CodeStep[] = [
  ...strategy, ...products, ...marketingAndSales, ...supplyChain, ...serviceDelivery, ...customerService, ...humanCapital,
  ...it, ...finance, ...assets, ...riskAndCompliance, ...externalRelationships, ...capabilities,
];

/** A code step's key: the workflow and the step it came from, and its kind, since one step may hold a body and a test. */
export const keyOf = (c: Pick<CodeStep, "from" | "step" | "kind">): string => `${c.from}#${c.step}#${c.kind}`;

/**
 * The code step a list holds for the workflow and step it came from, of the given kind when the step holds both.
 * A program module calls this as it loads, so a name that matches nothing is a defect of the module and fails its load.
 */
export const codeStep = (list: readonly CodeStep[], from: string, step: string, kind?: CodeStep["kind"]): CodeStep => {
  const found = list.filter((c) => c.from === from && c.step === step && (kind === undefined || c.kind === kind));
  if (found.length !== 1) throw new Refused({ rule: "program-definition", message: `${from}#${step}${kind ? ` (${kind})` : ""} names ${found.length} code steps, and a program attaches exactly one` });
  return found[0] as CodeStep;
};
