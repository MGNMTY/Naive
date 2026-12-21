// Written by packages/naive/importers/record-type-modules.ts from the data model and software-release.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SoftwareRelease as Record } from "./records.d.ts";

/** One deployment of a version of the business's own software or configuration into an environment: what goes out, into what, when, how it was checked afterwards and how it is backed out. It is not Naive's frozen release shell. */
export const SoftwareRelease = recordType<Record>()({
  id: "software-release",
  function: "it",
  data: "transactional",
  route: "it/releases",
  paths: ["instance/**/it/releases/*.json"],
  schema: "software-release.schema.json",
});
export type SoftwareRelease = Record;
