import { E7_7_7, E7_7_7_1, E7_7_7_2, E7_7_7_3, E7_7_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, WorkforceAnalysis, WorkforceAnalysisComputation } from "../../../../shared/owed.ts";

// APQC PCF 8.0, element 21444, name: "Select workforce analysis methodology"
// APQC PCF 8.0, element 21444, definition: "Consider stakeholder requirements, research questions, and organizations standards around research to select appropriate research methodology in support of workforce analytics."
// Ours, printed from the slots below, name: "Make the decision about how to study the workforce"
// Ours, printed from the slots below, definition: "Make the decision about how to study the workforce, so that the choice about how to study the workforce is made once, by the one who may make it, for reasons that can be read later. The question is stated by workforce analysis, which activity 7.7.7.2 computes. What could be chosen is stated by workforce analysis, which activity 7.7.7.3 computes. The options are judged by workforce analysis, which activity 7.7.7.1 computes. What is known about each option is stated by nothing, because no record says how well each method has worked before. Who may decide is stated by nothing, because no record says who may choose the method. What follows from it is stated by workforce analysis, which activity 7.7.7.4 computes. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis record. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_3: Element = {
  id: "7.7.7.3", level: 4, parent: E7_7_7,
  pcf_id: 21444,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: WorkforceAnalysisComputation, words: "how to study the workforce" }, {
    question: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    options: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "no record says how well each method has worked before" }, TEMPLATE_DRAFT),
    decider: proposed({ none: "no record says who may choose the method" }, TEMPLATE_DRAFT),
    consequences: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WorkforceAnalysis, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to select appropriate research methodology in support of workforce analytics", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
