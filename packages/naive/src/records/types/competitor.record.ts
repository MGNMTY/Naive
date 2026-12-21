// Written by packages/naive/importers/record-type-modules.ts from the data model and competitor.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Competitor as Record } from "./records.d.ts";

/** A person's master record for one competitor (Porter 1980). The signal projector may create it once from a signal's organization part and never writes it again */
export const Competitor = recordType<Record>()({
  id: "competitor",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/competitors/*.json"],
  schema: "competitor.schema.json",
});
export type Competitor = Record;
