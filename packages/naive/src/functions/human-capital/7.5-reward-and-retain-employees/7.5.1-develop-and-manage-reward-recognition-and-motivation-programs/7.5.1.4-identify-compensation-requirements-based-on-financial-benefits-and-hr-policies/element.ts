import { E7_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetVarianceComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10501, name: "Identify compensation requirements based on financial, benefits, and HR policies"
// APQC PCF 8.0, element 10501, definition: "Recognizing the employee requirements for compensation on the basis of the financial, benefits, and HR policies of the organization. Recognize individual compensation requirements regarding the financial policies of the organization. Consider the benefits plan and overall HR policies while selecting compensation requirements."
// Ours, printed from the slots below, name: "Identify each requirement of the pay plan"
// Ours, printed from the slots below, definition: "Identify each requirement of the pay plan, so that whoever makes the pay plan, and whoever checks it, mean the same thing by done. What must hold is stated by the compensation plan record. Where it comes from is stated by the policy record and the money summary record. What must meet it is stated by the compensation plan record. By when it must hold is stated by nothing, because no record says by when the pay plan must meet its requirements. That it holds is shown by budget variance, which activity 9.1.2.5 computes. It is changed or dropped only by the decision rights record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the compensation plan, money summary and policy records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_4: Element = {
  id: "7.5.1.4", level: 4, parent: E7_5_1,
  pcf_id: 10501,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: CompensationPlan, words: "the pay plan" }, {
    must_hold: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Policy }, { record: MoneySummary }], TEMPLATE_DRAFT),
    met_by: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when the pay plan must meet its requirements" }, TEMPLATE_DRAFT),
    check: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: CompensationPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
