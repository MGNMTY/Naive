import type { CodeStep } from "../../../../../engine/program/code.ts";
import { assetsRecorded } from "../../../assets-recorded.ts";

/** The rule element 9.1.4.4 runs. */
export const assetUtilizationRule: CodeStep = { element: "9.1.4.4", from: "finance/9-1-4-perform-cost-management", step: "asset-utilization", kind: "test", run: assetsRecorded(true) };
