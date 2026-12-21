// Written by packages/naive/importers/record-type-modules.ts from the data model and requisition.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Requisition as Record } from "./records.d.ts";

/** One request from inside the business to buy something: what is wanted, what it is for, by when and roughly what it costs. A person approves it, and the approved requisition is what a purchase order is raised from. */
export const Requisition = recordType<Record>()({
  id: "requisition",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/requisitions",
  paths: ["instance/**/supply-chain/requisitions/*.json"],
  schema: "requisition.schema.json",
});
export type Requisition = Record;
