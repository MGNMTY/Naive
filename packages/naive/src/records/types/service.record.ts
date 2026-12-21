// Written by packages/naive/importers/record-type-modules.ts from the data model and service.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Service as Record } from "./records.d.ts";

/** One service the business must keep running, for its own people or for its customers: what it does, who depends on it, the hours it is kept up and the systems it runs on. The set of them is the service catalog. */
export const Service = recordType<Record>()({
  id: "service",
  function: "it",
  data: "master",
  route: "it/services",
  paths: ["instance/**/it/services/*.json"],
  schema: "service.schema.json",
});
export type Service = Record;
