// Written by packages/naive/importers/record-type-modules.ts from the data model and handoff.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Handoff as Record } from "./records.d.ts";

/** Execution folded into operations (EE-038). */
export const Handoff = recordType<Record>()({
  id: "handoff",
  function: "service-delivery",
  data: "transactional",
  route: null,
  paths: ["instance/**/operations/handoffs/*.json"],
  schema: "handoff.schema.json",
});
export type Handoff = Record;
