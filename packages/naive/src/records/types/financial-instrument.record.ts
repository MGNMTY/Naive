// Written by packages/naive/importers/record-type-modules.ts from the data model and financial-instrument.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FinancialInstrument as Record } from "./records.d.ts";

/** One loan, investment, hedge, letter of credit or company card the business holds or owes: its terms, its counterparty and the account it settles on. It carries the instrument's terms and never a card number or a bank account number, which belong to the money account it points at. */
export const FinancialInstrument = recordType<Record>()({
  id: "financial-instrument",
  function: "finance",
  data: "master",
  route: "finance/instruments",
  paths: ["instance/**/finance/instruments/*.json"],
  schema: "financial-instrument.schema.json",
});
export type FinancialInstrument = Record;
