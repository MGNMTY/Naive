// Written by packages/naive/importers/record-type-modules.ts from the data model and part-disposition.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PartDisposition as Record } from "./records.d.ts";

/** One part taken out of an asset at the end of its life, or one set of like parts that stay together: which asset it came out of, what was settled for it and why, who has had it since, and where it ended with the proof. The asset itself stays on the asset register, and what a recycler made of the part is on the waste manifest. */
export const PartDisposition = recordType<Record>()({
  id: "part-disposition",
  function: "assets",
  data: "transactional",
  route: "assets/part-dispositions",
  paths: ["instance/**/assets/part-dispositions/*.json"],
  schema: "part-disposition.schema.json",
  sourceRole: "of-record",
});
export type PartDisposition = Record;
