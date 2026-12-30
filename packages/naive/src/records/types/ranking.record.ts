// Written by packages/naive/importers/record-type-modules.ts from the data model and ranking.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Ranking as Record } from "./records.d.ts";

/** One round of scoring: things of one kind, each given a score on each criterion of one model, on one day, by named judges, with the money and the days of work at hand. It is never changed, and a new round is a new ranking that names the one it replaces. A place is stored only where a person moved an item by hand and said why. */
export const Ranking = recordType<Record>()({
  id: "ranking",
  function: null,
  data: "transactional",
  route: "business/rankings",
  paths: ["instance/**/business/rankings/*.json"],
  schema: "ranking.schema.json",
  sourceRole: "of-record",
});
export type Ranking = Record;
