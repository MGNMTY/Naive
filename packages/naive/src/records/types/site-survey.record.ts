// Written by packages/naive/importers/record-type-modules.ts from the data model and site-survey.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SiteSurvey as Record } from "./records.d.ts";

/** One study of one piece of land or one building, made before the business commits to it or breaks into it. It says who may sell or let it, which uses are allowed, what it was used for before, what is in the ground and the walls, what state it is in and what must be put right. The rent, the terms and the score against the needs stay on the property option. */
export const SiteSurvey = recordType<Record>()({
  id: "site-survey",
  function: "assets",
  data: "transactional",
  route: "assets/site-surveys",
  paths: ["instance/**/assets/site-surveys/*.json"],
  schema: "site-survey.schema.json",
  sourceRole: "of-record",
});
export type SiteSurvey = Record;
