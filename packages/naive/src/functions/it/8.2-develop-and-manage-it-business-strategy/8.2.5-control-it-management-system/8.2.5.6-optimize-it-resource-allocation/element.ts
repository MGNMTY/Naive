import { E8_2_5, E8_2_5_3, E8_2_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItMeasuresAndAllocationDecision, ItPerformance, ItPerformanceComputation, ItSpend, ItSpendComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20688, name: "Optimize IT resource allocation"
// APQC PCF 8.0, element 20688, definition: "Create process to assign and manage IT assets that support organization's strategic goals."
// Ours, printed from the slots below, name: "Make the decision about where IT's money and people go"
// Ours, printed from the slots below, definition: "Make the decision about where IT's money and people go, so that the choice about where IT's money and people go is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT measures and allocation decision. What could be chosen is stated by the IT measures and allocation decision. The options are judged by the goal record. What is known about each option is stated by it performance, which activity 8.2.5.3 computes, it spend, which activity 8.2.5.4 computes and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT measures and allocation decision. It starts when the it performance record is written or the it spend record is written. It reads the it performance, it spend, budget, project and people records. It is held to the decision rights record. The founder performs it. It writes the decision record, request and ranking records. It records the IT measures and allocation decision."
export const e8_2_5_6: Element = {
  id: "8.2.5.6", level: 4, parent: E8_2_5,
  pcf_id: 20688,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItMeasuresAndAllocationDecision, words: "where IT's money and people go" }, {
    question: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ItPerformanceComputation, from: E8_2_5_3 }, { computed: ItSpendComputation, from: E8_2_5_4 }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPerformance, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assign and manage IT assets that support organization 's strategic goals", DEFINITION_CUE, 0.8),
  arrows: derived(readersOfWhatItWrites),
};
