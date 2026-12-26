import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2_4, E11_1_3, E11_1_3_5 } from "../../../handles.ts";
import { RiskAndComplianceAgent, RiskTreatmentStatusComputation, RisksDue, RisksDueComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { RiskActivityReview } from "../../../../../records/types/risk-activity-review.record.ts";

// APQC PCF 8.0, element 16461, name: "Analyze risk activities and update plans"
// APQC PCF 8.0, element 16461, definition: "Examining the impact of risk activities in order to update the existing scheme of risk management. Analyze and substantiate the potential for adverse consequences to occur. Consider the risks associated with the activity and the methods available to manage those risks."
// Ours, printed from the slots below, name: "Make each change to a function's plan for a risk"
// Ours, printed from the slots below, definition: "Make each change to a function's plan for a risk, so that a function's plan for a risk is altered on purpose, and what depended on the old way still works. What is altered is stated by the risk record. Why it is made is stated by risks due, which activity 11.1.3.5 computes and the risk record. Whom and what it touches is stated by the risk record. What could go wrong is stated by the risk record. How it is undone is stated by nothing, because no record says how a changed plan for a risk is put back. It is approved only by the decision rights record. That it took hold is shown by risk treatment status, which activity 11.1.2.4 computes. It starts when the risks due record is written. It reads the risk and risks due records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk activity review and risk records."
export const e11_1_3_6: Element = {
  id: "11.1.3.6", level: 4, parent: E11_1_3,
  pcf_id: 16461,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Risk, words: "a function's plan for a risk" }, {
    from_to: proposed({ record: Risk }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: RisksDueComputation, from: E11_1_3_5 }, { record: Risk }], TEMPLATE_DRAFT),
    touches: proposed({ record: Risk }, TEMPLATE_DRAFT),
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a changed plan for a risk is put back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskActivityReview, type: "stored", place: "inside" }, { record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: RisksDue, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage those risks", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
