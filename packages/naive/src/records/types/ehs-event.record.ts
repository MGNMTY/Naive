// Written by packages/naive/importers/record-type-modules.ts from the data model and ehs-event.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EhsEvent as Record } from "./records.d.ts";

/** One injury, illness, spill, near miss or unsafe condition at work: what happened, when and where, how many people were harmed and how badly, and whether the law wants it written in a log or told to an authority. People are given by id, and nothing medical is kept. */
export const EhsEvent = recordType<Record>()({
  id: "ehs-event",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/ehs-events",
  paths: ["instance/**/capabilities/ehs-events/*.json"],
  schema: "ehs-event.schema.json",
  sourceRole: "of-record",
});
export type EhsEvent = Record;
