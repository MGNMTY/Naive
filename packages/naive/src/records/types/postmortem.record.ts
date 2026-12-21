// Written by packages/naive/importers/record-type-modules.ts from the data model and postmortem.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Postmortem as Record } from "./records.d.ts";

/** One blameless postmortem (Google SRE book ch. 15; ISO 9001:2015 clause 10.2; APQC PCF 13.3.3): summary, impact, timeline, contributing causes as process or system conditions, corrective and preventive actions with owners, and lessons. The capabilities agent drafts it; a person reviews it before it closes */
export const Postmortem = recordType<Record>()({
  id: "postmortem",
  function: "capabilities",
  data: "transactional",
  route: null,
  paths: ["instance/**/capabilities/postmortems/*.json"],
  schema: "postmortem.schema.json",
});
export type Postmortem = Record;
