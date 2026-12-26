import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2_4, E11_1_3 } from "../../../handles.ts";
import { RiskAndComplianceAgent, RiskToleranceDecision, RiskTreatmentDecision, RiskTreatmentStatusComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InsuranceReview } from "../../../../../records/types/insurance-review.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16458, name: "Develop mitigation plans for risks"
// APQC PCF 8.0, element 16458, definition: "Developing possibilities and arrangements to improve opportunities and reduce deviations to project objectives."
// Ours, printed from the slots below, name: "Develop the plan for reducing the risks a function carries"
// Ours, printed from the slots below, definition: "Develop the plan for reducing the risks a function carries, so that those who work on reducing the risks a function carries reach one result by a date, and each knows their part. The result it is meant to reach is stated by the risk treatment decision. The work that gets there is stated by the risk record. Who does each part is stated by the risk record. By when each part is done is stated by nothing, because the risk record holds a review date and no date by which the treatment is done. The money and hours it may use are stated by nothing, because the risk record holds what the risk could cost and not what its treatment may spend. What it takes for granted is stated by the risk record. Whether it is on course is seen from risk treatment status, which activity 11.1.2.4 computes. It is approved only by the decision rights record. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the insurance review and risk records."
export const e11_1_3_3: Element = {
  id: "11.1.3.3", level: 4, parent: E11_1_3,
  pcf_id: 16458,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Risk, words: "reducing the risks a function carries" }, {
    result: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Risk }, TEMPLATE_DRAFT),
    who: proposed({ record: Risk }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the risk record holds a review date and no date by which the treatment is done" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the risk record holds what the risk could cost and not what its treatment may spend" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Risk }, TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InsuranceReview, type: "stored", place: "inside" }, { record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11_1_3 },
    { ref: DecisionRights, source: E11_1_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and reduce deviations to project objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
