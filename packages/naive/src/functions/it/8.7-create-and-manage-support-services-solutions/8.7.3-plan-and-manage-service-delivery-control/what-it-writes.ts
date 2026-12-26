// What the activities of 8.7.3 that write no record today are to write (../../writing.ts).
import { E8_7_3_1 } from "../../handles.ts";
import type { ProcessWriting } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [],
  left: [
    {
      activity: E8_7_3_1, because: "no record type yet", type: "it-calendar-entry",
      says: "The result is a calendar of the jobs that repeat, such as backups and updates, and of the hours in which systems may be changed, and no record holds a job with its day, its hour and what must finish before it",
    },
  ],
};
