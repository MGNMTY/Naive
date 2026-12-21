// Written by packages/naive/importers/record-type-modules.ts from the data model and data-room-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DataRoomCatalog as Record } from "./records.d.ts";

/** The reference library's data room (EE-285): the five kinds, the 13 functions and each document with the builder that fills it from the index and the gap it shows */
export const DataRoomCatalog = recordType<Record>()({
  id: "data-room-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "data-room-catalog.schema.json",
});
export type DataRoomCatalog = Record;
