// Written by packages/naive/importers/record-type-modules.ts from the data model and ip-asset.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IpAsset as Record } from "./records.d.ts";

/** One piece of intellectual property the business holds or claims: a patent, a trademark, a design, a copyright work, a trade secret or a domain name. It says where it is registered, who holds it on paper, who made it, what it protects and when the next renewal falls due. */
export const IpAsset = recordType<Record>()({
  id: "ip-asset",
  function: "external-relationships",
  data: "master",
  route: "relationships/ip",
  paths: ["instance/**/relationships/ip/*.json"],
  schema: "ip-asset.schema.json",
});
export type IpAsset = Record;
