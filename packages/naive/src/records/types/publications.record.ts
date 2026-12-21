// Written by packages/naive/importers/record-type-modules.ts from the data model and publications.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Publications as Record } from "./records.d.ts";

/** Every place the venture has published: channel, artifact, url, the sha256 of the built output that is live, the person who approved it, when, earlier versions and any embargo. naive publish writes it; packages/naive/src/engine/check-publications.ts checks it */
export const Publications = recordType<Record>()({
  id: "publications",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/publications.json"],
  schema: "publications.schema.json",
});
export type Publications = Record;
