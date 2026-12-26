// What the activity of 8.6.3 that writes no record today is to write (../../writing.ts).
import { E8_6_3_5 } from "../../handles.ts";
import type { ProcessWriting } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [],
  left: [
    {
      activity: E8_6_3_5, because: "no record type yet", type: "it-calendar-entry",
      says: "The list of coming deployments with their hours is read from the approved changes and is not written a second time. What this activity adds itself is the days on which nothing may be deployed and who was told of each date, and no record holds either",
    },
  ],
};
