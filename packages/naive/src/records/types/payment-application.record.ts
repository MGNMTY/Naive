// Written by packages/naive/importers/record-type-modules.ts from the data model and payment-application.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PaymentApplication as Record } from "./records.d.ts";

/** How one sum that came in was laid against bills: who sent it and for what, each bill it settles and how much, why it is short or over, and what is done with money that fits no bill. It is appended once. Laying the money out again is a second record that names the first. */
export const PaymentApplication = recordType<Record>()({
  id: "payment-application",
  function: "finance",
  data: "transactional",
  route: "finance/payment-applications",
  paths: ["instance/**/finance/payment-applications/*.json"],
  schema: "payment-application.schema.json",
  sourceRole: "of-record",
});
export type PaymentApplication = Record;
