// Every hand-written rule of products, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { improvementsToExistingRule } from "./2.2-generate-and-define-new-product-service-ideas/2.2.2-generate-new-product-service-concepts/2.2.2.5-identify-potential-improvements-to-existing-products-and-services/a-product-in-use.ts";
import { bundlingOpportunitiesRule } from "./2.2-generate-and-define-new-product-service-ideas/2.2.3-define-product-service-development-requirements/2.2.3.3-identify-product-service-bundling-opportunities/more-than-one-offering.ts";
import { checkTouchpointsRule } from "./check-touchpoints.ts";
import { askBugsRule } from "./validation-or-a-product-in-use.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  improvementsToExistingRule,
  bundlingOpportunitiesRule,
  askBugsRule,
  checkTouchpointsRule,
];
