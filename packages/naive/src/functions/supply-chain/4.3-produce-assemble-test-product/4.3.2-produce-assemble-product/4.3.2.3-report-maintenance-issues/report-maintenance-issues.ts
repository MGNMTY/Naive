import type { CodeStep } from "../../../../../engine/program/code.ts";
import { holdsBuildEquipment } from "../../holds-build-equipment.ts";

/** The rule element 4.3.2.3 runs. */
export const reportMaintenanceIssuesRule: CodeStep = { element: "4.3.2.3", from: "supply-chain/4-3-2-produce-assemble-product", step: "report-maintenance-issues", kind: "test", run: holdsBuildEquipment };
