// Written by packages/naive/importers/record-type-modules.ts from the data model and request-for-quotation.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RequestForQuotation as Record } from "./records.d.ts";

/** One round of asking for prices: what is wanted, which suppliers are asked and why, what each quote must say, the last day to answer, how the quotes are judged, and the questions and answers sent to all of them. A person approves it before it goes out, and each answer is a quote. */
export const RequestForQuotation = recordType<Record>()({
  id: "request-for-quotation",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/requests-for-quotation",
  paths: ["instance/**/supply-chain/requests-for-quotation/*.json"],
  schema: "request-for-quotation.schema.json",
  sourceRole: "of-record",
});
export type RequestForQuotation = Record;
