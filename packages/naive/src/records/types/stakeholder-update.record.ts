// Written by packages/naive/importers/record-type-modules.ts from the data model and stakeholder-update.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { StakeholderUpdate as Record } from "./records.d.ts";

/** One investor or board update for one period (APQC PCF 12.1.3, 12.3.1): headline, metrics with their source, highlights, lowlights, at most three asks and runway. The external-relationships agent drafts it; a person approves and sends it (public-commitment) */
export const StakeholderUpdate = recordType<Record>()({
  id: "stakeholder-update",
  function: "external-relationships",
  data: "transactional",
  route: null,
  paths: ["instance/**/investor-relations/updates/*.json"],
  schema: "stakeholder-update.schema.json",
});
export type StakeholderUpdate = Record;
