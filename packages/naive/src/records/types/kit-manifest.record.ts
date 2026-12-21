// Written by packages/naive/importers/record-type-modules.ts from the data model and layer.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Layer as Record } from "./records.d.ts";

/** A layer manifest (was a kit manifest): skills, record types the layer still owns, record types it reads and writes, checks. The file is <layer>/layer.json (EE-071). Venture packages are packages/naive/library/packages/<name>/package.json. A kit is Mentura's and lives in the app that installs it. */
export const KitManifest = recordType<Record>()({
  id: "kit-manifest",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "layer.schema.json",
});
export type KitManifest = Record;
