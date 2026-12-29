// The record types IT asks for, none of them written yet. Agreed by: nobody yet.
import { crisisArrangement } from "./crisis-arrangement.ts";
import { dataSourceCheck } from "./data-source-check.ts";
import { itCalendarEntry } from "./it-calendar-entry.ts";
import { itCustomerNeed } from "./it-customer-need.ts";
import { jobRun } from "./job-run.ts";
import { penetrationTest } from "./penetration-testing.ts";
import { securityAlert } from "./security-alert.ts";
import { systemTest } from "./system-testing.ts";
import { userAccount } from "./user-account.ts";
import type { AskedFor } from "./shape.ts";

export { CHOICES } from "./choices.ts";
export { OWNED_ELSEWHERE } from "./owned-elsewhere.ts";
export { MOVED, REFUSED } from "./refused.ts";

export const ASKED_FOR: readonly AskedFor[] = [crisisArrangement, dataSourceCheck, itCalendarEntry, itCustomerNeed, jobRun, penetrationTest, securityAlert, systemTest, userAccount];
