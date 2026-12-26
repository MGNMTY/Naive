// What the activities of 8.4.3 that write no record today are to write (../../writing.ts).
import { E8_4_3_2 } from "../../handles.ts";
import type { ProcessWriting } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [],
  left: [
    { activity: E8_4_3_2, because: "no record type yet", type: "data-erasure", says: "What was destroyed, under which rule, how, and with which copies has no record. A policy says when data must go and a legal hold says when it may not, but nothing says that it went" },
  ],
};
