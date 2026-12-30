import { E13_3_4_5, E13_3_4_6, E13_3_4_6_6 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualitySupportRequest } from "../../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../../records/types/knowledge-article.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";
import { Postmortem } from "../../../../../../records/types/postmortem.record.ts";

// APQC PCF 8.0, element 17510, name: "Transfer proven EQMS methods"
// APQC PCF 8.0, element 17510, definition: "Recording and transferring the best practices and proven methods associated with enterprise quality management systems (EQMS) that can be leveraged in improving the organization's framework. Record proven methodologies and approaches with the objective of communicating them for upgrading, refining, and enhancing the organization's systems."
// Ours, printed from the slots below, name: "Pass on the knowledge about ways to raise quality that have been proven"
// Ours, printed from the slots below, definition: "Pass on the knowledge about ways to raise quality that have been proven, so that what was learned about ways to raise quality that have been proven is used by those who were not there. What was learned is stated by the postmortem record and a quality support request that task 13.3.4.6.6 raises. That it is so is shown by eqms assessment, which activity 13.3.4.5 computes. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when the metric reading record is written or the performance assessment record is written. It reads the postmortem and performance assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_6: Element = {
  id: "13.3.4.6.6", level: 5, parent: E13_3_4_6,
  pcf_id: 17510,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: QualitySupportRequest, words: "ways to raise quality that have been proven" }, {
    learned: proposed([{ record: Postmortem }, { request: QualitySupportRequest, raised_by: E13_3_4_6_6 }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
