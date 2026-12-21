// Written by packages/naive/importers/record-type-modules.ts from the data model and obligation.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Obligation as Record } from "./records.d.ts";

/** One entry of the obligations register, the compliance calendar: a filing, tax, election, renewal or notice with its due date, authority, owner and evidence (ISO 37301:2021 4.5; APQC 11.2.2.2). The agent prepares; a person files, signs and pays. Only the risk-and-compliance agent (risk-and-compliance-agent) or a person writes it (writer function) */
export const Obligation = recordType<Record>()({
  id: "obligation",
  function: "risk-and-compliance",
  data: "master",
  route: null,
  paths: ["instance/**/legal/obligations/*.json"],
  schema: "obligation.schema.json",
});
export type Obligation = Record;
