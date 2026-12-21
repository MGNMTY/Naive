// Written by packages/naive/importers/record-type-modules.ts from the data model and public-assets.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PublicAssets as Record } from "./records.d.ts";

/** The register of what the venture ships as it is, in public/ (I-23, J-2, J-3, J-4): each file's source, license and credit, facts code reads from its bytes, alt text and who wrote it; remote images as links with a note in raw/; the hosts an agent may fetch from */
export const PublicAssets = recordType<Record>()({
  id: "public-assets",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/public/assets.json"],
  schema: "public-assets.schema.json",
});
export type PublicAssets = Record;
