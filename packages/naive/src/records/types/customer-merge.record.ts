// Written by packages/naive/importers/record-type-modules.ts from the data model and customer-merge.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CustomerMerge as Record } from "./records.d.ts";

/** One time customer accounts turned out to be the same customer and were joined: which were joined, which one stays, what showed it and which account was believed where they disagreed. A joined account keeps its state and its own fields. For as long as an entry names it as joined and no later entry undoes that one, every record that names it, such as an order or a loyalty entry, is read as naming the account in kept, and on from there when that one was joined in turn. A contract names no account: the contracts of the customer are found by the party of the relationship of each account, the kept one and every joined one. A joined account is not worked while the merge stands: no visit, review or action is due from it, and its open goals, actions, planned contacts and memberships are carried to the kept account. An entry is appended once and never moved; a merge that proves wrong is taken back by a later entry, and from that day each account is read and worked as itself again. */
export const CustomerMerge = recordType<Record>()({
  id: "customer-merge",
  function: "marketing-and-sales",
  data: "transactional",
  route: "customers/customer-merges",
  paths: ["instance/**/customers/customer-merges/*.json"],
  schema: "customer-merge.schema.json",
  sourceRole: "of-record",
});
export type CustomerMerge = Record;
