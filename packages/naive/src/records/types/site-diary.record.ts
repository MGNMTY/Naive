// Written by packages/naive/importers/record-type-modules.ts from the data model and site-diary.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SiteDiary as Record } from "./records.d.ts";

/** One day on one building site: the weather, who worked there, what was built and delivered, who looked round for danger, which quality checks were made, what was found wrong, late or unsafe, what work was stopped and what let it start again. It is written on the day and not changed afterwards. */
export const SiteDiary = recordType<Record>()({
  id: "site-diary",
  function: "assets",
  data: "transactional",
  route: "assets/site-diaries",
  paths: ["instance/**/assets/site-diaries/*.json"],
  schema: "site-diary.schema.json",
  sourceRole: "of-record",
});
export type SiteDiary = Record;
