// What the activities of 8.2.2 that write no record today are to write (../../writing.ts).
import { E8_2_2_1, E8_2_2_2, E8_2_2_5 } from "../../handles.ts";
import type { ProcessWriting } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [],
  left: [
    {
      activity: E8_2_2_1, because: "no record type yet", type: "ranking",
      says: "Its result is a set of questions to ask of every IT project, how heavily each one counts and the goal behind it. A policy could state the pass mark and the exemptions, but no record holds the questions with their weights, and those are the heart of it",
    },
    {
      activity: E8_2_2_2, because: "worked out from other records",
      says: "The money still free is what the budget sets aside for IT, less what approved projects have claimed and what running charges will still take. Code works it out on the day it is asked for, and what to do with the money is chosen where the set of projects is adjusted",
    },
    {
      activity: E8_2_2_5, because: "no record type yet", type: "project-plan",
      says: "It settles which people, for how much of their time, and which systems go to which project. A project on record holds its money and its dates, and nowhere the hours of each role or the systems it may use. Which work goes first when there is not enough for all is chosen where the hours and the money are shared out",
    },
  ],
};
