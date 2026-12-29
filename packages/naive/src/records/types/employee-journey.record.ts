// Written by packages/naive/importers/record-type-modules.ts from the data model and employee-journey.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EmployeeJourney as Record } from "./records.d.ts";

/** How one kind of employee goes through the business from the job notice to the last day: each moment that counts, how it goes today and what people say of it, how it is meant to go and what it should bring, and what managers and tools do to make it so. It describes a kind of employee and never one person. */
export const EmployeeJourney = recordType<Record>()({
  id: "employee-journey",
  function: "human-capital",
  data: "master",
  route: "people/employee-journeys",
  paths: ["instance/**/people/employee-journeys/*.json"],
  schema: "employee-journey.schema.json",
  sourceRole: "of-record",
});
export type EmployeeJourney = Record;
