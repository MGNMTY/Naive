// Written by packages/naive/importers/record-type-modules.ts from the data model and departure.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Departure as Record } from "./records.d.ts";

/** One person leaving the business for good: whether they retire, resign or are let go, when that was said, their last day, what they were offered and signed, what was explained to them about money and cover, who takes over their work and what only they knew, what they gave back and what each department still has to close. It is resolved when nothing is left open, and withdrawn if the person stays. */
export const Departure = recordType<Record>()({
  id: "departure",
  function: "human-capital",
  data: "transactional",
  route: "people/departures",
  paths: ["instance/**/people/departures/*.json"],
  schema: "departure.schema.json",
  sourceRole: "of-record",
});
export type Departure = Record;
