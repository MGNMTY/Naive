// Written by packages/naive/importers/record-type-modules.ts from the data model and distribution-limit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DistributionLimit as Record } from "./records.d.ts";

/** One limit on storing or moving goods: the place, route, asset or item it holds for, what it limits, the figure, where the figure comes from, whether it can be moved and what that costs, and when it is looked at again. A person accepts it before a plan is held to it. How an item keeps is its quality standard, and how much of it to hold is on the item. */
export const DistributionLimit = recordType<Record>()({
  id: "distribution-limit",
  function: "supply-chain",
  data: "master",
  route: "supply-chain/distribution-limits",
  paths: ["instance/**/supply-chain/distribution-limits/*.json"],
  schema: "distribution-limit.schema.json",
  sourceRole: "of-record",
});
export type DistributionLimit = Record;
