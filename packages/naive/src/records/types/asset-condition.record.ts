// Written by packages/naive/importers/record-type-modules.ts from the data model and asset-condition.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AssetCondition as Record } from "./records.d.ts";

/** One look at one asset on one day: why it was looked at, how well it works, what was measured or seen, how hard it is used, what follows if it fails, and whether it is sound. It is written once and never edited, so how an asset ages is read from its looks in order. The work that follows is a work order. A check that passes or fails goods, a new installation or a gauge is an inspection. */
export const AssetCondition = recordType<Record>()({
  id: "asset-condition",
  function: "assets",
  data: "transactional",
  route: "assets/conditions",
  paths: ["instance/**/assets/conditions/*.json"],
  schema: "asset-condition.schema.json",
  sourceRole: "of-record",
});
export type AssetCondition = Record;
