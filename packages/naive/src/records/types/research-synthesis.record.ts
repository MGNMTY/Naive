// Written by packages/naive/importers/record-type-modules.ts from the data model and research-synthesis.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ResearchSynthesis as Record } from "./records.d.ts";

/** What the business concluded from its research taken together: the question it set out to answer, who was studied and how, the findings with how strongly each is held, what the research cannot say and what is still open. The interviews and sources hold the research itself; this holds the reading of it. */
export const ResearchSynthesis = recordType<Record>()({
  id: "research-synthesis",
  function: "strategy",
  data: "transactional",
  route: "validation/research-syntheses",
  paths: ["instance/**/validation/research-syntheses/*.json"],
  schema: "research-synthesis.schema.json",
});
export type ResearchSynthesis = Record;
