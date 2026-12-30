// Written by packages/naive/importers/record-type-modules.ts from the data model and employee-communication.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EmployeeCommunication as Record } from "./records.d.ts";

/** The plan of what the business tells its own people over one period, or about one project or change: what it should bring about, which groups are spoken to, by which channels, and each message planned, with who says it and on which day. The finished words of a message and the day it went out are another record. */
export const EmployeeCommunication = recordType<Record>()({
  id: "employee-communication",
  function: null,
  data: "master",
  route: "business/employee-communications",
  paths: ["instance/**/business/employee-communications/*.json"],
  schema: "employee-communication.schema.json",
  sourceRole: "of-record",
});
export type EmployeeCommunication = Record;
