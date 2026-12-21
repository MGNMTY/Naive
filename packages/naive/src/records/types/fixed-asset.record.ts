// Written by packages/naive/importers/record-type-modules.ts from the data model and fixed-asset.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FixedAsset as Record } from "./records.d.ts";

/** One entry of the asset register: a piece of equipment, its custodian, cost and disposal (ISO 55000:2024; APQC 10.3.2). Only the assets agent (assets-agent) or a person writes it (writer function) */
export const FixedAsset = recordType<Record>()({
  id: "fixed-asset",
  function: "assets",
  data: "master",
  route: null,
  paths: ["instance/**/assets/register/*.json"],
  schema: "fixed-asset.schema.json",
});
export type FixedAsset = Record;
