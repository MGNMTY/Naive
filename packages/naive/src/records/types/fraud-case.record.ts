// Written by packages/naive/importers/record-type-modules.ts from the data model and fraud-case.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FraudCase as Record } from "./records.d.ts";

/** One suspected or proven fraud against the business: the scheme it follows, how it came to light, what it cost, what was recovered and who it was reported to. People and organisations are named by record id, and nothing about an investigation that is not for the whole business belongs here. */
export const FraudCase = recordType<Record>()({
  id: "fraud-case",
  function: "finance",
  data: "transactional",
  route: "finance/fraud-cases",
  paths: ["instance/**/finance/fraud-cases/*.json"],
  schema: "fraud-case.schema.json",
});
export type FraudCase = Record;
