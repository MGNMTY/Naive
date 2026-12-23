import type { CodeStep } from "../../../../../engine/program/code.ts";
import { holdsBuildEquipment } from "../../holds-build-equipment.ts";

/** The rule element 4.3.1.5 runs. */
export const planForPreventiveMaintenanceRule: CodeStep = { element: "4.3.1.5", from: "supply-chain/4-3-1-schedule-production", step: "plan-for-preventive-maintenance", kind: "test", run: holdsBuildEquipment };
