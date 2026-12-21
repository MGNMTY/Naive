// Written by packages/naive/importers/record-type-modules.ts from the data model and stream.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Stream as Record } from "./records.d.ts";

/** Declares one append-only stream and whether it is sensitive (EE-070). */
export const DataStream = recordType<Record>()({
  id: "data-stream",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/customers/_streams/*/stream.json","instance/**/investors/_streams/*/stream.json","instance/**/money/_streams/*/stream.json"],
  schema: "stream.schema.json",
});
export type DataStream = Record;
