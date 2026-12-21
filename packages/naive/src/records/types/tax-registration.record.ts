// Written by packages/naive/importers/record-type-modules.ts from the data model and tax-registration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TaxRegistration as Record } from "./records.d.ts";

/** One tax the business is registered for in one place: the scheme, the authority, the identifier it files under, how often it files and when the next one is due. The long-term duty it creates belongs in the obligation it points at, and each return filed against it is a filing the risk and compliance function owns. */
export const TaxRegistration = recordType<Record>()({
  id: "tax-registration",
  function: "finance",
  data: "master",
  route: "finance/tax-registrations",
  paths: ["instance/**/finance/tax-registrations/*.json"],
  schema: "tax-registration.schema.json",
});
export type TaxRegistration = Record;
