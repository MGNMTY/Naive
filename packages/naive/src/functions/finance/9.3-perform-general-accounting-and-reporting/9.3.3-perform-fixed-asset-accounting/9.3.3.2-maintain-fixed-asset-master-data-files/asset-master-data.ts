import type { CodeStep } from "../../../../../engine/program/code.ts";
import { assetsRecorded } from "../../../assets-recorded.ts";

/** The rule element 9.3.3.2 runs. A lease alone counts, because the register then lacks what is leased. */
export const assetMasterDataRule: CodeStep = { element: "9.3.3.2", from: "finance/9-3-3-perform-fixed-asset-accounting", step: "asset-master-data", kind: "test", run: assetsRecorded(true) };
