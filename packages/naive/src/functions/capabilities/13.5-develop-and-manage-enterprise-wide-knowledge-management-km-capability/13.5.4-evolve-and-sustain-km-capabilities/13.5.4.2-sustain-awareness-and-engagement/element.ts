import { E13_5_2_1, E13_5_4, E13_5_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmAssessmentComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20970, name: "Sustain awareness and engagement"
// APQC PCF 8.0, element 20970, definition: "Developing awareness about available knowledge bases and promoting their use to maximize their impact."
// Ours, printed from the slots below, name: "Keep up the communication about the knowledge that is there to be used"
// Ours, printed from the slots below, definition: "Keep up the communication about the knowledge that is there to be used, so that the people the knowledge that is there to be used matters to know what they need to know, in time to use it. Whom it is for is stated by the request record that activity 13.5.4.2 writes. What it says is stated by the request record that activity 13.5.4.2 writes. In whose name it is sent is stated by the employee communication record. Where and when it reaches them is stated by the employee communication record. What it changed is seen from km assessment, which activity 13.5.2.1 computes. It goes out only once approved by the decision rights record. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the performance assessment record. It is held to the KM strategy record. The capabilities agent performs it. It writes the request, knowledge article, metric, project stakeholder register and employee communication records."
export const e13_5_4_2: Element = {
  id: "13.5.4.2", level: 4, parent: E13_5_4,
  pcf_id: 20970,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.38), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: KnowledgeArticle, words: "the knowledge that is there to be used" }, {
    audience: proposed({ record: Request, writer: E13_5_4_2 }, TEMPLATE_DRAFT),
    message: proposed({ record: Request, writer: E13_5_4_2 }, TEMPLATE_DRAFT),
    sender: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    channel: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    effect: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Request, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: PerformanceAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
