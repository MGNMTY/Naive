// Written by packages/naive/importers/record-type-modules.ts from the data model and board-meeting.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BoardMeeting as Record } from "./records.d.ts";

/** One meeting of the board: when and where it was held, the notice given, who attended and whether a quorum was present, what was on the agenda, the motions and how they were voted, and the minutes once they are approved. */
export const BoardMeeting = recordType<Record>()({
  id: "board-meeting",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/board-meetings",
  paths: ["instance/**/relationships/board-meetings/*.json"],
  schema: "board-meeting.schema.json",
});
export type BoardMeeting = Record;
