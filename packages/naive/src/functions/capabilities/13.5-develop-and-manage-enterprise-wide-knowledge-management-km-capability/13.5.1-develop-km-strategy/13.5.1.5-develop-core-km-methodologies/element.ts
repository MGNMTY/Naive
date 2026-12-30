import { E13_5_1, E13_5_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmAssessmentComputation, KmStrategyDecision } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11105, name: "Develop core KM methodologies"
// APQC PCF 8.0, element 11105, definition: "Creating core knowledge management procedures and methodologies. Initiate developing a strategy, planning, execution, and improvement."
// Ours, printed from the slots below, name: "Design the process for catching answers while work is done and using them again"
// Ours, printed from the slots below, definition: "Design the process for catching answers while work is done and using them again, so that catching answers while work is done and using them again comes out the same way each time, whoever does the work. What starts it is stated by the support case record, the project record and the postmortem record. What it takes in is stated by the support case record, the project record and the postmortem record. The steps are stated by the KM strategy decision. The rules it is held to are stated by the KM strategy decision. What comes out is stated by the knowledge article record. Whether it goes right is seen from km assessment, which activity 13.5.2.1 computes. Who answers for it is stated by the knowledge article record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the knowledge article record. It is held to the decision rights record. The capabilities agent performs it. It writes the knowledge article, metric, process and request records."
export const e13_5_1_5: Element = {
  id: "13.5.1.5", level: 4, parent: E13_5_1,
  pcf_id: 11105,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "catching answers while work is done and using them again" }, {
    start: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }], TEMPLATE_DRAFT),
    uses: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }], TEMPLATE_DRAFT),
    steps: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rules: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    watched: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
