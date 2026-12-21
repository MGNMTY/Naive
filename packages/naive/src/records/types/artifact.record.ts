// Written by packages/naive/importers/record-type-modules.ts from the data model and artifact.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Artifact as Record } from "./records.d.ts";

/** A view built from records for a reader (document, deck, dashboard, design, page, file, site), naming the records it read; artifacts are what get published, records never are. packages/naive/src/engine/check-artifacts.ts flags one stale when a record it cites changes */
export const Artifact = recordType<Record>()({
  id: "artifact",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/artifacts/*.json"],
  schema: "artifact.schema.json",
});
export type Artifact = Record;
