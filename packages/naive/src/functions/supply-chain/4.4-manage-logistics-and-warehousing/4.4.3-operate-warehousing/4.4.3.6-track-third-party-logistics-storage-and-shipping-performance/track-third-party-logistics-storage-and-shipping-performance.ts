import type { CodeStep } from "../../../../../engine/program/code.ts";
import { usesThirdPartyLogistics } from "../../../uses-third-party-logistics.ts";

/** The rule element 4.4.3.6 runs. */
export const trackThirdPartyLogisticsStorageAndShippingPerformanceRule: CodeStep = { element: "4.4.3.6", from: "supply-chain/4-4-3-operate-warehousing", step: "track-third-party-logistics-storage-and-shipping-performance", kind: "test", run: usesThirdPartyLogistics };
