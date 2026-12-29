// Written by packages/naive/importers/record-type-modules.ts from the data model and bargaining-round.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BargainingRound as Record } from "./records.d.ts";

/** One round of talks with the union or other body that speaks for a group of employees: who speaks for each side and for whom, what is on the table, the notices given, the figures each side asked for and was given, each offer with what it would cost, and where the talks stuck and who was called in to help. The agreement it ends in is an employment contract. */
export const BargainingRound = recordType<Record>()({
  id: "bargaining-round",
  function: "human-capital",
  data: "transactional",
  route: "people/bargaining-rounds",
  paths: ["instance/**/people/bargaining-rounds/*.json"],
  schema: "bargaining-round.schema.json",
  sourceRole: "of-record",
});
export type BargainingRound = Record;
