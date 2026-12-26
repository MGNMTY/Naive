// What of IT's agreed specifications is built so far. The two tests that read these lists fail when something passes its
// acceptance test and is not named here, and when something named here passes it no longer, so nothing is taken out.
import type { ElementId } from "../../core/element-id.ts";

/** The activities that write what ./what-it-writes.ts says. */
export const BUILT: readonly ElementId[] = [];
/** The record types written as ./record-types-asked-for/ says. */
export const WRITTEN: readonly string[] = ["crisis-arrangement", "data-source-check", "it-calendar-entry", "it-customer-need", "job-run", "penetration-test", "security-alert", "system-test", "user-account"];
