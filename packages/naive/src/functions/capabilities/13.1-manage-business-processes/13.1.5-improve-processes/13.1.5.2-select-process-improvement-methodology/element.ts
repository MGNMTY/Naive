import { E13_1_5, E13_1_5_1, E13_1_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ImprovementMethodDecision, ImprovementOpportunitiesComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11138, name: "Select process improvement methodology"
// APQC PCF 8.0, element 11138, definition: "Assessing and choosing methodologies to identify, analyze, and improve existing processes within an organization to meet new goals and objective. Assess the various methodologies available such as process mapping, statistical process control, and simulation. Choose the most appropriate and effective methodology."
// Ours, printed from the slots below, name: "Make the decision about which method to improve a process by"
// Ours, printed from the slots below, definition: "Make the decision about which method to improve a process by, so that the choice about which method to improve a process by is made once, by the one who may make it, for reasons that can be read later. The question is stated by the improvement method decision. What could be chosen is stated by the improvement method decision. The options are judged by improvement opportunities, which activity 13.1.5.1 computes. What is known about each option is stated by the process record. Who may decide is stated by the decision rights record. What follows from it is stated by the improvement method decision and a request request that activity 13.1.5.3 raises. It starts when the process improvement record is written. It reads the process improvement and process records. It is held to the decision rights record. The founder performs it. It writes the knowledge article and request records. It records the improvement method decision."
export const e13_1_5_2: Element = {
  id: "13.1.5.2", level: 4, parent: E13_1_5,
  pcf_id: 11138,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ImprovementMethodDecision, words: "which method to improve a process by" }, {
    question: proposed({ decision: ImprovementMethodDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ImprovementMethodDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Process }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ImprovementMethodDecision }, { request: Request, raised_by: E13_1_5_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ImprovementMethodDecision, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: ProcessImprovement, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet new goals", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
