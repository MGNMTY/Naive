// Written by packages/naive/importers/record-type-modules.ts from the data model and signal.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Signal as Record } from "./records.d.ts";

/** One immutable, dated, content-addressed and rated signal, at signals/<type>/<subject>/<yyyy-mm-dd>-<id>.json in a library. A venture's local library is raw/signals/, so a signal a person emits sits at raw/signals/signals/...; it is written once and never edited, and a correction is a new signal that retracts or supersedes it */
export const Signal = recordType<Record>()({
  id: "signal",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/raw/signals/signals/*/*/*.json"],
  schema: "signal.schema.json",
});
export type Signal = Record;
