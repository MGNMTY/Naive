// Written by packages/naive/importers/record-type-modules.ts from the data model and risk.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Risk as Record } from "./records.d.ts";

/** One entry of the risk register: cause, consequence, owner, likelihood and impact as 90% ranges, the impact citing a source or marked an estimate (EE-212), treatment and review date (ISO 31000:2018 6.4 to 6.6). Only the risk-and-compliance agent (risk-and-compliance-agent) or a person writes it (writer function) */
export const Risk = recordType<Record>()({
  id: "risk",
  function: "risk-and-compliance",
  data: "master",
  route: null,
  paths: ["instance/**/legal/risks/*.json"],
  schema: "risk.schema.json",
});
export type Risk = Record;
