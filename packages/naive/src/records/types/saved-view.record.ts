// Written by packages/naive/importers/record-type-modules.ts from the data model and saved-view.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SavedView as Record } from "./records.d.ts";

/** One saved view over one record type: the fields it shows, its filters and sort, and its layout (table, board, calendar, timeline or gallery). A definition, never code: viewProblems in packages/naive/src/records/views.ts checks every field it names against the viewed record type's columns, and check-ventures runs it. The HTTP API serves its rows at GET /ventures/<venture>/views/<id>/rows. Route views/[id] */
export const SavedView = recordType<Record>()({
  id: "saved-view",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/views/*.json"],
  schema: "saved-view.schema.json",
});
export type SavedView = Record;
