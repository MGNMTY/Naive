// Written by packages/naive/importers/record-type-modules.ts from the data model and raise.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Raise as Record } from "./records.d.ts";

/** One fundraise as a bounded project (APQC PCF 12.1; Graham, How to Raise Money): the ask and the milestone it reaches, opening and stop dates, the securities exemption, materials, target investors with their pipeline status, and every meeting with its follow-up. Only the external-relationships agent or a person writes it (writer function). Accepting terms is an ownership-or-control decision a person takes */
export const Raise = recordType<Record>()({
  id: "raise",
  function: "external-relationships",
  data: "transactional",
  route: null,
  paths: ["instance/**/investor-relations/raises/*.json"],
  schema: "raise.schema.json",
});
export type Raise = Record;
