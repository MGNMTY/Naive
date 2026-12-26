// Written by packages/naive/importers/record-type-modules.ts from the data model and release.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Release as Record } from "./records.d.ts";

/** A release (C-11, I-17): the venture's static shell, written by node packages/naive/src/router/orchestration/build-release.ts. release.json is the manifest (confirmed records frozen in with their sha256, date and who confirmed them; named live holes; the route table as the release holds it; frozen command answers); card.json is the release card's data (P-25, O-7). The frozen copies under .release/records/ keep their own record types. Read without the router by node packages/naive/src/interfaces/cli/start-release.ts */
export const Release = recordType<Record>()({
  id: "release",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/.release/release.json","instance/**/.release/card.json"],
  schema: "release.schema.json",
});
export type Release = Record;
