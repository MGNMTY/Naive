// Written by packages/naive/importers/record-type-modules.ts from the data model and board.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Board as Record } from "./records.d.ts";

/** Formal and advisory boards, their seats and reserved matters */
export const Board = recordType<Record>()({
  id: "board",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/board.json"],
  schema: "board.schema.json",
});
export type Board = Record;
