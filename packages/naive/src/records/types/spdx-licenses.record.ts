// Written by packages/naive/importers/record-type-modules.ts from the data model and spdx-licenses.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SpdxLicenses as Record } from "./records.d.ts";

/** The identifiers of one SPDX License List release (EE-264): the license identifiers, the deprecated ones and the license exception identifiers, and no license text. Written by packages/naive/importers/import-spdx.ts; packages/naive/src/engine/spdx.ts parses a product's or an artifact's license expression against it */
export const SpdxLicenses = recordType<Record>()({
  id: "spdx-licenses",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "spdx-licenses.schema.json",
});
export type SpdxLicenses = Record;
