// Written by packages/naive/importers/record-type-modules.ts from the data model and competitive-landscape.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CompetitiveLandscape as Record } from "./records.d.ts";

/** What signals say about the competitive field as a whole: one record for the venture, folded from the signals salient for it whatever company each is about. Worked out when it is read and kept nowhere (EE-639), so nobody writes it; a person corrects it by emitting a superseding signal. A recipe renders it as one record, its one subject the whole pattern */
export const CompetitiveLandscape = recordType<Record>()({
  id: "competitive-landscape",
  function: "strategy",
  data: "derived",
  route: null,
  paths: ["instance/**/competition/landscape.json"],
  schema: "competitive-landscape.schema.json",
});
export type CompetitiveLandscape = Record;
