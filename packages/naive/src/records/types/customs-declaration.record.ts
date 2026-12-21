// Written by packages/naive/importers/record-type-modules.ts from the data model and customs-declaration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CustomsDeclaration as Record } from "./records.d.ts";

/** One declaration to a customs authority for goods moving in or out: the goods with their tariff classification and value, the duty and tax calculated on them, and any preference claimed under a trade agreement. The screening it rests on and the payment of the duty are named by id. */
export const CustomsDeclaration = recordType<Record>()({
  id: "customs-declaration",
  function: "finance",
  data: "transactional",
  route: "finance/customs-declarations",
  paths: ["instance/**/finance/customs-declarations/*.json"],
  schema: "customs-declaration.schema.json",
});
export type CustomsDeclaration = Record;
