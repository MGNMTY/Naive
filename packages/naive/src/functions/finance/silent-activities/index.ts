// What each Finance activity writes that wrote no record before, and the ten activities that are left, with the reason.
import { planningAndManagementAccountingActivities } from "./9.1.ts";
import { revenueActivities } from "./9.2.ts";
import { generalAccountingActivities } from "./9.3.ts";
import { fixedAssetActivities } from "./9.4.ts";
import { payablesActivities } from "./9.6.ts";
import { treasuryActivities } from "./9.7.ts";
import { internalControlActivities } from "./9.8.ts";
import { taxActivities } from "./9.9.ts";
import { internationalFundsActivities } from "./9.10.ts";
import { globalTradeActivities } from "./9.11.ts";
import type { Specified } from "./what-an-activity-writes.ts";

export const SILENT_ACTIVITIES: readonly Specified[] = [
  ...planningAndManagementAccountingActivities, ...revenueActivities, ...generalAccountingActivities, ...fixedAssetActivities,
  ...payablesActivities, ...treasuryActivities, ...internalControlActivities, ...taxActivities,
  ...internationalFundsActivities, ...globalTradeActivities,
];

/** An activity that writes nothing yet. Its specification comes with what it waits for. */
export type Left = { readonly activity: string; readonly needs: string; readonly says: string };
const PRIVATE = "a rule for who may see what a person earns, and the record types that keep it";
export const LEFT: readonly Left[] = [
  { activity: "9.1.3.4", needs: PRIVATE, says: "What a product costs to make rests on what the people who make it earn." },
  { activity: "9.1.5.6", needs: PRIVATE, says: "What an activity costs rests on what the people who do it earn." },
  { activity: "9.5.1.2", needs: "a rule for who may see a person's leave", says: "It will ask each person for the hours they worked, and note when they were away." },
  { activity: "9.5.1.3", needs: "a rule for who may see a person's leave, and a leave report of each person's own", says: "It will report each person's paid and unpaid leave to that person." },
  { activity: "9.5.1.4", needs: "a rule for who may see a person's leave", says: "It will put hours that break a rule to a person." },
  { activity: "9.5.1.5", needs: "a rule for who may see a person's leave", says: "It will work out the share of paid time that customers pay for." },
  { activity: "9.5.3.1", needs: PRIVATE, says: "It will plan the payroll tax of the year ahead." },
  { activity: "9.5.3.2", needs: PRIVATE, says: "It will bring that plan up to date when a month closes." },
  { activity: "9.5.3.4", needs: PRIVATE, says: "It will give each person a yearly statement of their own pay." },
  { activity: "9.5.3.5", needs: PRIVATE, says: "It will draft the payroll tax return of a quarter." },
];
