import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E11_1_3_3 } from "../../../../handles.ts";
import { RiskAndComplianceAgent, RiskTreatmentDecision } from "../../../../../shared/owed.ts";
import { Contract } from "../../../../../../records/types/contract.record.ts";
import { InsuranceReview } from "../../../../../../records/types/insurance-review.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../../records/types/lease.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 18129, name: "Assess adequacy of insurance coverage"
// APQC PCF 8.0, element 18129, definition: "Evaluating the changing needs for insurance coverage. Research available insurance providers and offerings."
// Ours, printed from the slots below, name: "Make the assessment of the insurance the business holds"
// Ours, printed from the slots below, definition: "Make the assessment of the insurance the business holds, so that whether the insurance the business holds is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the risk record and the lease record. The evidence is stated by the contract record and the insurance review record. What was found is stated by the risk record. Who judges is stated by the decision rights record. What is done about it is stated by the risk record and the risk treatment decision. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_3_1: Element = {
  id: "11.1.3.3.1", level: 5, parent: E11_1_3_3,
  pcf_id: 18129,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "the insurance the business holds" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed([{ record: Risk }, { record: Lease }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Contract }, { record: InsuranceReview }], TEMPLATE_DRAFT),
    found: proposed({ record: Risk }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed([{ record: Risk }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
