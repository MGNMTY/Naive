// Written by packages/naive/importers/record-type-modules.ts from the data model and content-group.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ContentGroup as Record } from "./records.d.ts";

/** One group the business sorts its content into: its one agreed name, what belongs in it, the other words people use for it, and where it sits among the other groups. The group with no wider group stands for the whole set, and says what the set is for. */
export const ContentGroup = recordType<Record>()({
  id: "content-group",
  function: "capabilities",
  data: "master",
  route: "capabilities/content-groups",
  paths: ["instance/**/capabilities/content-groups/*.json"],
  schema: "content-group.schema.json",
  sourceRole: "of-record",
});
export type ContentGroup = Record;
