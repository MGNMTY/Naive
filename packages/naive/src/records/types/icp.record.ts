// Written by packages/naive/importers/record-type-modules.ts from the data model and icp-profile.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IcpProfile as Record } from "./records.d.ts";

/** Who the venture serves: one record per ideal customer profile, each with its own id, exactly one primary (EE-051); a strategy statement, gated. The older single strategy/icp.json is split by the icp-profiles migration */
export const Icp = recordType<Record>()({
  id: "icp",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/icp/*.json"],
  schema: "icp-profile.schema.json",
});
export type Icp = Record;
