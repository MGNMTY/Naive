import { E13_5_2_2, E13_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, KmApproachesDecision, KmAssessmentComputation, KmStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11114, name: "Develop new KM approaches"
// APQC PCF 8.0, element 11114, definition: "Designing new policies, procedures, and guidelines to support knowledge management."
// Ours, printed from the slots below, name: "Develop the design of each new way of keeping knowledge"
// Ours, printed from the slots below, definition: "Develop the design of each new way of keeping knowledge, so that whoever makes each new way of keeping knowledge knows what to make, and it does what it is for once made. What it must do is stated by the KM approaches decision. Its parts, and how they fit, are stated by the KM approaches decision. How it behaves in use is stated by the KM approaches decision. What it must stay within is stated by the KM strategy decision. Why this was chosen is stated by km assessment, which activity 13.5.2.2 computes. That it works is shown by the metric reading record. It is approved only by the decision rights record. It starts when the KM strategy is decided or the KM assessment names a gap an approach must close. It reads the performance assessment and knowledge article records. It is held to the KM strategy record. The founder performs it. It writes the process and request records. It records the KM approaches decision."
export const e13_5_3_1: Element = {
  id: "13.5.3.1", level: 4, parent: E13_5_3,
  pcf_id: 11114,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: KnowledgeArticle, words: "each new way of keeping knowledge" }, {
    does: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    limits: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    why: proposed({ computed: KmAssessmentComputation, from: E13_5_2_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: KmApproachesDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: PerformanceAssessment, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: KmStrategyDecision, source: E13_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support knowledge management", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
