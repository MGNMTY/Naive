// Written by packages/naive/importers/record-type-modules.ts from the data model and waste-manifest.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WasteManifest as Record } from "./records.d.ts";

/** One shipment of hazardous waste off the venture's site, from the venture to a transporter to a receiving facility: what is in it, who carries it, who takes it and the date it arrived. A person certifies it, and it settles when the facility's signed copy comes back. */
export const WasteManifest = recordType<Record>()({
  id: "waste-manifest",
  function: "assets",
  data: "transactional",
  route: "assets/waste-manifests",
  paths: ["instance/**/assets/waste-manifests/*.json"],
  schema: "waste-manifest.schema.json",
});
export type WasteManifest = Record;
