import { E7_5_2, E7_5_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BenefitReconciliation, BenefitReconciliationComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { BenefitEnrollment } from "../../../../../records/types/benefit-enrollment.record.ts";

// APQC PCF 8.0, element 10507, name: "Perform benefit reconciliation"
// APQC PCF 8.0, element 10507, definition: "Carrying out reconciliation of benefits delivered to employees. Compare the estimated benefit requirement made by the employee and the actual amount of benefits the employee is entitled to receive."
// Ours, printed from the slots below, name: "Run the controls on what is paid for benefits"
// Ours, printed from the slots below, definition: "Run the controls on what is paid for benefits, so that a mistake or a fraud in what is paid for benefits is stopped, or seen soon after. The risk it holds down is stated by nothing, because no record names the risk of paying for the wrong benefits. What it checks or limits is stated by the benefit enrollment record and the money summary record. It is performed by benefit reconciliation, which activity 7.5.2.4 computes. When it runs is stated by nothing, because no record says how often the check on benefits runs. That it ran is shown by benefit reconciliation, which activity 7.5.2.4 computes. What follows when it fails is stated by nothing, because no record says what follows when the check on benefits is missed. It starts when the benefit enrollment record is written. It reads the benefit enrollment and money summary records. It is held to the decision rights record. The human capital agent performs it. It computes benefit reconciliation."
export const e7_5_2_4: Element = {
  id: "7.5.2.4", level: 4, parent: E7_5_2,
  pcf_id: 10507,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: BenefitReconciliation, words: "what is paid for benefits" }, {
    risk: proposed({ none: "no record names the risk of paying for the wrong benefits" }, TEMPLATE_DRAFT),
    check: proposed([{ record: BenefitEnrollment }, { record: MoneySummary }], TEMPLATE_DRAFT),
    by: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often the check on benefits runs" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    failed: proposed({ none: "no record says what follows when the check on benefits is missed" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenefitReconciliation, type: "computed", place: "inside", by: BenefitReconciliationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BenefitEnrollment, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
