// Written by packages/naive/importers/record-type-modules.ts from the data model and waste-stream.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WasteStream as Record } from "./records.d.ts";

/** One kind of waste the business makes: the work it comes from, whether it is hazardous and how that is known, how it is held, what stands there now and the ways it may go. A dangerous material that is still of use is a hazardous substance, and this record points at it. What became of a load once it had gone is on its waste manifest. */
export const WasteStream = recordType<Record>()({
  id: "waste-stream",
  function: "assets",
  data: "master",
  route: "assets/waste-streams",
  paths: ["instance/**/assets/waste-streams/*.json"],
  schema: "waste-stream.schema.json",
  sourceRole: "of-record",
});
export type WasteStream = Record;
