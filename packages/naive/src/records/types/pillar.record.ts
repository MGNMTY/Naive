// Written by packages/naive/importers/record-type-modules.ts from the data model and pillar.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Pillar as Record } from "./records.d.ts";

/** The product, brand and business pillars: teams, roles and deliverables. The template holds the guides; a venture holds one-line stubs that link to them */
export const Pillar = recordType<Record>()({
  id: "pillar",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/pillars/*.md"],
  schema: "pillar.schema.json",
});
export type Pillar = Record;
