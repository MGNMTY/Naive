// Every hand-written rule of capabilities, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { planAndDeployEqmsScopeRule } from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.2-plan-and-deploy-the-eqms-scope-targets-and-goals/processes-with-checks.ts";
import { identifyChangeChampionsRule } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.3-identify-change-champion-s/more-than-one-person.ts";
import { formDesignTeamRule } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.4-form-design-team/three-or-more-people.ts";
import { assessCulturalContextRule } from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.9-assess-cultural-context/stale-process.ts";
import { defineCoreAndUnitRolesRule } from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.2-define-roles-and-accountability-of-core-group-versus-operating-units/three-or-more-functions.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  planAndDeployEqmsScopeRule,
  identifyChangeChampionsRule,
  formDesignTeamRule,
  assessCulturalContextRule,
  defineCoreAndUnitRolesRule,
];
