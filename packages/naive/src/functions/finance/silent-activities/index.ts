// Every Finance activity that writes no record on main, and what it should write.
import { planningAndManagementAccountingActivities } from "./9.1.ts";
import { revenueActivities } from "./9.2.ts";
import { generalAccountingActivities } from "./9.3.ts";
import { fixedAssetActivities } from "./9.4.ts";
import { payrollActivities } from "./9.5.ts";
import { payablesActivities } from "./9.6.ts";
import { treasuryActivities } from "./9.7.ts";
import { internalControlActivities } from "./9.8.ts";
import { taxActivities } from "./9.9.ts";
import { internationalFundsActivities } from "./9.10.ts";
import { globalTradeActivities } from "./9.11.ts";
import type { SilentActivity } from "./shape.ts";

export const SILENT_ACTIVITIES: readonly SilentActivity[] = [
  ...planningAndManagementAccountingActivities, ...revenueActivities, ...generalAccountingActivities, ...fixedAssetActivities,
  ...payrollActivities, ...payablesActivities, ...treasuryActivities, ...internalControlActivities, ...taxActivities,
  ...internationalFundsActivities, ...globalTradeActivities,
];
