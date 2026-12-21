// Written by packages/naive/importers/record-type-modules.ts from the data model and purchase-order.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PurchaseOrder as Record } from "./records.d.ts";

/** One purchase order to a supplier (APQC PCF 4.2.3; Incoterms 2020): lines, currency, Incoterms rule and named place, delivery date, payment terms and status. Owned by the supply-chain function; only the supply-chain agent or a person writes it. It commits money, so its writes carry decision class spend-money and an agent's write is held as a draft for a person */
export const PurchaseOrder = recordType<Record>()({
  id: "purchase-order",
  function: "supply-chain",
  data: "transactional",
  route: null,
  paths: ["instance/**/supply-chain/purchase-orders/*.json"],
  schema: "purchase-order.schema.json",
});
export type PurchaseOrder = Record;
