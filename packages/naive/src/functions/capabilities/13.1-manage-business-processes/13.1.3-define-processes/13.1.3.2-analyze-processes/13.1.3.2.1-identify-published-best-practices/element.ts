import { E13_1_3_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../../records/types/benchmark-comparison.record.ts";
import { KnowledgeArticle } from "../../../../../../records/types/knowledge-article.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 20140, name: "Identify published best practices"
// APQC PCF 8.0, element 20140, definition: "Realizing those practices and procedures that are the most effective to the success of the business and making that information available."
// Ours, printed from the slots below, name: "Find the knowledge about how others do the same work best"
// Ours, printed from the slots below, definition: "Find the knowledge about how others do the same work best, so that what was learned about how others do the same work best is used by those who were not there. What was learned is stated by the knowledge article record. That it is so is shown by the benchmark comparison record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record and the process record. When it stops being true is stated by the knowledge article record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the knowledge article and benchmark comparison records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3_2_1: Element = {
  id: "13.1.3.2.1", level: 5, parent: E13_1_3_2,
  pcf_id: 20140,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: Process, words: "how others do the same work best" }, {
    learned: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ record: KnowledgeArticle }, { record: Process }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
