// Written by packages/naive/importers/record-type-modules.ts from the data model and shipment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Shipment as Record } from "./records.d.ts";

/** One consignment moving in or out: what is in it, who carries it, where it goes, the date promised against the date it arrived, and what happened on delivery. */
export const Shipment = recordType<Record>()({
  id: "shipment",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/shipments",
  paths: ["instance/**/supply-chain/shipments/*.json"],
  schema: "shipment.schema.json",
});
export type Shipment = Record;
