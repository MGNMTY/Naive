// Written by packages/naive/importers/record-type-modules.ts from the data model and architecture-principle.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ArchitecturePrinciple as Record } from "./records.d.ts";

/** One rule the business's systems are built to, with the reason behind it and what it means for the work. A design is judged against the principles that are active; an exception to one is the risk and compliance function's policy exception. */
export const ArchitecturePrinciple = recordType<Record>()({
  id: "architecture-principle",
  function: "it",
  data: "reference",
  route: "it/architecture-principles",
  paths: ["instance/**/it/architecture-principles/*.json"],
  schema: "architecture-principle.schema.json",
});
export type ArchitecturePrinciple = Record;
