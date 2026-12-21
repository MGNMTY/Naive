// Written by packages/naive/importers/record-type-modules.ts from the data model and experiment-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ExperimentCatalog as Record } from "./records.d.ts";

/** The experiments a venture runs to test a business idea, from the structure of Bland and Osterwalder, Testing Business Ideas (2019): each one's phase (discovery or validation), the themes it tests (desirability, feasibility, viability), its cost, setup time, run time and evidence strength on the book's five steps, whether it shows the venture's offer to people outside, the site page kind it needs, the record types a run writes, and a pre-registration template in the shape of EE-220 whose thresholds are examples, which packages/naive/src/checks/check-experiments.ts turns into that record and validates, so the shape is checked and not merely claimed. Every title is Naive's working name and every score Naive's estimate until a person checks them against the book, and the catalog holds fewer experiments than the book's 44 */
export const ExperimentCatalog = recordType<Record>()({
  id: "experiment-catalog",
  function: "strategy",
  data: "reference",
  route: null,
  paths: [],
  schema: "experiment-catalog.schema.json",
});
export type ExperimentCatalog = Record;
