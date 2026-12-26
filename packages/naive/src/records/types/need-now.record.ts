// Written by packages/naive/importers/record-type-modules.ts from the data model and need-now.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { NeedNow as Record } from "./records.d.ts";

/** Need-now priors per venture record type and phase, with conditions that raise or lower them (EE-028) */
export const NeedNow = recordType<Record>()({
  id: "need-now",
  function: null,
  data: "reference",
  route: null,
  paths: [],
  schema: "need-now.schema.json",
});
export type NeedNow = Record;
