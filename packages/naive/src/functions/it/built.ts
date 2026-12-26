// What of IT's agreed specifications is built so far. The two tests that read these lists fail when something passes its
// acceptance test and is not named here, and when something named here passes it no longer, so nothing is taken out.
import { ElementId } from "../../core/element-id.ts";

/** The activities that write what ./what-it-writes.ts says. */
export const BUILT: readonly ElementId[] = ([
  "8.1.2.1", "8.1.2.3", "8.1.3.3", "8.1.4.1", "8.1.4.4", "8.1.4.5", "8.1.4.7", "8.1.5.1", "8.1.5.2", "8.1.5.4", "8.1.6.1", "8.1.6.2", "8.1.6.4", "8.1.7.2", "8.1.7.4",
  "8.2.1.3", "8.2.1.4", "8.2.1.6", "8.2.3.4", "8.2.4.1", "8.2.4.2", "8.2.4.3", "8.2.4.4", "8.2.4.5", "8.2.4.6", "8.2.5.1", "8.2.5.5", "8.2.5.6", "8.2.5.9", "8.2.6.3", "8.2.6.4", "8.2.7.1", "8.2.7.5", "8.2.7.6", "8.2.7.7",
  "8.3.1.1", "8.3.1.3", "8.3.1.4", "8.3.1.6", "8.3.1.8", "8.3.1.9", "8.3.2.1", "8.3.2.4", "8.3.3.2", "8.3.3.5", "8.3.3.6", "8.3.3.7", "8.3.3.8", "8.3.3.9", "8.3.3.10", "8.3.5.4", "8.3.5.5", "8.3.6.1", "8.3.6.2", "8.3.6.4", "8.3.7.1", "8.3.7.2", "8.3.7.3", "8.3.7.4", "8.3.7.6", "8.3.8.5", "8.3.8.8",
  "8.4.1.1", "8.4.1.3", "8.4.2.5", "8.4.4.3",
  "8.5.1.1", "8.5.1.3", "8.5.1.4", "8.5.2.3", "8.5.2.4", "8.5.3.1", "8.5.3.2", "8.5.3.4", "8.5.3.5", "8.5.4.1", "8.5.5.1",
  "8.6.1.3", "8.6.1.4", "8.6.2.5", "8.6.5.1",
  "8.7.1.3", "8.7.1.4", "8.7.1.5", "8.7.2.2", "8.7.2.3", "8.7.2.4", "8.7.2.5", "8.7.2.6", "8.7.4.1", "8.7.4.3", "8.7.4.4", "8.7.4.5", "8.7.5.2", "8.7.5.3", "8.7.5.4", "8.7.5.6", "8.7.5.7", "8.7.5.10", "8.7.6.3", "8.7.6.7",
] as const).map((id) => ElementId.make(id));
/** The record types written as ./record-types-asked-for/ says. */
export const WRITTEN: readonly string[] = ["crisis-arrangement", "data-source-check", "it-calendar-entry", "it-customer-need", "job-run", "penetration-test", "security-alert", "system-test", "user-account"];
