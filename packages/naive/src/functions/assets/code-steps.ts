// Every hand-written rule of assets, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { specifyMaintenancePoliciesRule } from "./10.3-maintain-assets/10.3.1-plan-asset-maintenance/10.3.1.3-specify-maintenance-policies/needs-servicing.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  specifyMaintenancePoliciesRule,
];
