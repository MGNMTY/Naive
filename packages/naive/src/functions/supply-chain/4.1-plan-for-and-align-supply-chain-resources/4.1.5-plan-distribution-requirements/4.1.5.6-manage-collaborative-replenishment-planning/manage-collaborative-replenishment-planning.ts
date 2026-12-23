import type { CodeStep } from "../../../../../engine/program/code.ts";
import { usesThirdPartyLogistics } from "../../../uses-third-party-logistics.ts";

/** The rule element 4.1.5.6 runs. */
export const manageCollaborativeReplenishmentPlanningRule: CodeStep = { element: "4.1.5.6", from: "supply-chain/4-1-5-plan-distribution-requirements", step: "manage-collaborative-replenishment-planning", kind: "test", run: usesThirdPartyLogistics };
