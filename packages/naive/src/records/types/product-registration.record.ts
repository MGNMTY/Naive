// Written by packages/naive/importers/record-type-modules.ts from the data model and product-registration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProductRegistration as Record } from "./records.d.ts";

/** One unit a customer told the business they have: which product, its serial or batch number, when and where they got it, and how to reach them if it must be recalled. */
export const ProductRegistration = recordType<Record>()({
  id: "product-registration",
  function: "customer-service",
  data: "master",
  route: "support/product-registrations",
  paths: ["instance/**/support/product-registrations/*.json"],
  schema: "product-registration.schema.json",
  sourceRole: "of-record",
});
export type ProductRegistration = Record;
