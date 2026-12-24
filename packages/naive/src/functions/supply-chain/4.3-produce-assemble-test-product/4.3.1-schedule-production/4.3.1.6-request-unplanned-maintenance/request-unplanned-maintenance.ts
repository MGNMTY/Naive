import type { CodeStep } from "../../../../../engine/program/code.ts";
import { buildEquipmentFailed } from "../build-equipment-failed.ts";

/** The rule element 4.3.1.6 runs. */
export const requestUnplannedMaintenanceRule: CodeStep = { element: "4.3.1.6", from: "supply-chain/4-3-1-schedule-production", step: "request-unplanned-maintenance", kind: "test", run: buildEquipmentFailed };
