import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2, E11_1_2_3, E11_1_2_4 } from "../../../handles.ts";
import { ObjectiveRequest, RiskAndComplianceAgent, RiskTreatmentDecision, RiskTreatmentStatusComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16448, name: "Develop risk mitigation and management strategy and integrate with existing performance management processes"
// APQC PCF 8.0, element 16448, definition: "Developing activities to improve opportunities and lessen threats. Specify the organization's objectives. Evolve strategies and policies to attain these objectives. Assign resources to project objectives."
// Ours, printed from the slots below, name: "Develop the plan for reducing the largest risks to the business"
// Ours, printed from the slots below, definition: "Develop the plan for reducing the largest risks to the business, so that those who work on reducing the largest risks to the business reach one result by a date, and each knows their part. The result it is meant to reach is stated by the risk treatment decision and an objective request that activity 11.1.2.3 raises. The work that gets there is stated by the risk record. Who does each part is stated by the risk record. By when each part is done is stated by nothing, because the risk record holds a review date and no date by which the treatment is done. The money and hours it may use are stated by nothing, because the risk record holds what the risk could cost and not what its treatment may spend. What it takes for granted is stated by the risk record. Whether it is on course is seen from risk treatment status, which activity 11.1.2.4 computes. It is approved only by the decision rights record. It starts when the risk treatment decision is taken. It reads the risk, risk treatment and goal records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record. It raises an objective request."
export const e11_1_2_3: Element = {
  id: "11.1.2.3", level: 4, parent: E11_1_2,
  pcf_id: 16448,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Risk, words: "reducing the largest risks to the business" }, {
    result: proposed([{ decision: RiskTreatmentDecision }, { request: ObjectiveRequest, raised_by: E11_1_2_3 }], TEMPLATE_DRAFT),
    work: proposed({ record: Risk }, TEMPLATE_DRAFT),
    who: proposed({ record: Risk }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the risk record holds a review date and no date by which the treatment is done" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the risk record holds what the risk could cost and not what its treatment may spend" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Risk }, TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: ObjectiveRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: RiskTreatmentDecision, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
