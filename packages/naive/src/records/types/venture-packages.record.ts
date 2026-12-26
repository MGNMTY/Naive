// Written by packages/naive/importers/record-type-modules.ts from the data model and venture-packages.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VenturePackages as Record } from "./records.d.ts";

/** Venture packages (EE-067, EE-069): the assumed governance model; core packages by department (each record's one home, what it reads, priors per phase with conditions, what completion unlocks); handoff packages by receiver; record-level dependencies; the question matrix */
export const VenturePackages = recordType<Record>()({
  id: "venture-packages",
  function: null,
  data: "reference",
  route: null,
  paths: [],
  schema: "venture-packages.schema.json",
});
export type VenturePackages = Record;
