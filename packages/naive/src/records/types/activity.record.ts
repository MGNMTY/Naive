// Written by packages/naive/importers/record-type-modules.ts from the data model and activity.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Activity as Record } from "./records.d.ts";

/** Time spent in the venture on one day from transcript timestamps alone: sessions, active minutes, messages, estimated tokens in, in the venture's time zone; internal by default (naive activity, TRANSCRIPT_DIAGNOSIS_V2) */
export const Activity = recordType<Record>()({
  id: "activity",
  function: "service-delivery",
  data: "transactional",
  route: null,
  paths: ["instance/**/operations/activity/*.json"],
  schema: "activity.schema.json",
});
export type Activity = Record;
