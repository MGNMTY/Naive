// Written by packages/naive/importers/record-type-modules.ts from the data model and spend-register.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SpendRegister as Record } from "./records.d.ts";

/** One line of the spend register, one paid service per record (lead agents design, build plan item 2). Only the finance agent (finance-agent) or a person writes it (writer function). The access matrix is the source map's spend-register rules: the bank statement sync masters amount, currency and dates, finance owns status, IT's tool record masters approval (packages/naive/template/knowledge/sources.json) */
export const SpendRegister = recordType<Record>()({
  id: "spend-register",
  function: "finance",
  data: "transactional",
  route: null,
  paths: ["instance/**/finance/spend/*.json"],
  schema: "spend-register.schema.json",
});
export type SpendRegister = Record;
