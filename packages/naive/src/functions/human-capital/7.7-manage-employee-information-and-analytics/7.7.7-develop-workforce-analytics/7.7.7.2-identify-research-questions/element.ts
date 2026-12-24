import { E7_7_7, E7_7_7_1, E7_7_7_2, E7_7_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, WorkforceAnalysis, WorkforceAnalysisComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";

// APQC PCF 8.0, element 21443, name: "Identify research questions"
// APQC PCF 8.0, element 21443, definition: "Summarize stakeholder requirements into discrete research questions in support of workforce analytics."
// Ours, printed from the slots below, name: "Make the decision about which questions to ask about the workforce"
// Ours, printed from the slots below, definition: "Make the decision about which questions to ask about the workforce, so that the choice about which questions to ask about the workforce is made once, by the one who may make it, for reasons that can be read later. The question is stated by workforce analysis, which activity 7.7.7.1 computes. What could be chosen is stated by workforce analysis, which activity 7.7.7.2 computes. The options are judged by the goal record. What is known about each option is stated by nothing, because no record says what is already known about each question. Who may decide is stated by nothing, because no record says who may choose the questions. What follows from it is stated by workforce analysis, which activity 7.7.7.3 computes. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis and goal records. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_2: Element = {
  id: "7.7.7.2", level: 4, parent: E7_7_7,
  pcf_id: 21443,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.58), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: WorkforceAnalysisComputation, words: "which questions to ask about the workforce" }, {
    question: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    options: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "no record says what is already known about each question" }, TEMPLATE_DRAFT),
    decider: proposed({ none: "no record says who may choose the questions" }, TEMPLATE_DRAFT),
    consequences: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
