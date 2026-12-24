// Every hand-written rule of service delivery, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { reviewProceduresRule } from "./5.1-establish-service-delivery-governance-and-strategies/5.1.2-develop-service-delivery-strategies/5.1.2.6-review-and-validate-service-delivery-procedures/two-engagements-closed.ts";
import { tellTheClientRule } from "./5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/behind-on-a-promise.ts";
import { openHandoffsRule } from "./deliverable-due-soon.ts";
import { askEngagementsRule } from "./engagement-running-or-signed.ts";
import { askOffersRule } from "./sells-a-service.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  reviewProceduresRule,
  tellTheClientRule,
  askOffersRule,
  askEngagementsRule,
  openHandoffsRule,
];
