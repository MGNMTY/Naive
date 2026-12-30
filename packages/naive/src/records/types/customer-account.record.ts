// Written by packages/naive/importers/record-type-modules.ts from the data model and customer-account.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CustomerAccount as Record } from "./records.d.ts";

/** What the business keeps in order to look after one customer: how closely it is looked after, whom to deal with there, where its contact details are kept, the goals and actions planned with it and its loyalty memberships. Who the customer is, who holds the relationship and where it stands are on the relationship it names. While a customer merge that nobody has taken back names an account as joined, that account keeps its state and is not worked: its planned contacts, reviews, goals, actions and memberships are looked after on the account that stays, so the customer is visited once. Customer Service writes its contact points too, when a customer registers a product (6.3.1), and nothing else on it. Billing terms and the credit limit are Finance's. */
export const CustomerAccount = recordType<Record>()({
  id: "customer-account",
  function: null,
  data: "master",
  route: "customers/customer-accounts",
  paths: ["instance/**/customers/customer-accounts/*.json"],
  schema: "customer-account.schema.json",
  sourceRole: "of-record",
});
export type CustomerAccount = Record;
