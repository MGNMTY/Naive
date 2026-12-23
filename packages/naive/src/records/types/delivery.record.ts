// Written by packages/naive/importers/record-type-modules.ts from the data model and delivery.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Delivery as Record } from "./records.d.ts";

/** One thing the business sends to someone outside it, whichever function writes it, so its owner is the venture. Only a person approves one */
export const Delivery = recordType<Record>()({
  id: "delivery",
  function: null,
  data: "transactional",
  route: "operations/deliveries",
  paths: ["instance/**/operations/deliveries/*.json"],
  schema: "delivery.schema.json",
  sourceRole: "of-record",
});
export type Delivery = Record;
