// Written by packages/naive/importers/record-type-modules.ts from the data model and policy-exception.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PolicyException as Record } from "./records.d.ts";

/** One request to depart from a rule a policy sets, with the reason, what holds the risk down meanwhile and the date it lapses. Approving one widens what the rules permit, so a person approves it and it always expires. */
export const PolicyException = recordType<Record>()({
  id: "policy-exception",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/policy-exceptions",
  paths: ["instance/**/legal/policy-exceptions/*.json"],
  schema: "policy-exception.schema.json",
});
export type PolicyException = Record;
