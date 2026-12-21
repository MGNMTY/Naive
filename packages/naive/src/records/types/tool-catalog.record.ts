// Written by packages/naive/importers/record-type-modules.ts from the data model and tool-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ToolCatalog as Record } from "./records.d.ts";

/** The tools a business needs: each function's APQC level 2 process groups, and each tool's function, process groups and the record types it reads, writes or proposes. A tool with no function is universal. Consoles build their navigation from it (venture console spec, phase 3) */
export const ToolCatalog = recordType<Record>()({
  id: "tool-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "tool-catalog.schema.json",
});
export type ToolCatalog = Record;
