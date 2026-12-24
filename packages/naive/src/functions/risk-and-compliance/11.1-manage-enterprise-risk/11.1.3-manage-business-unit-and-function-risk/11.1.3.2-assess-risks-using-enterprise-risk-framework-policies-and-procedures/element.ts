import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_3 } from "../../../handles.ts";
import { RiskAndComplianceAgent, RiskToleranceDecision } from "../../../../shared/owed.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16457, name: "Assess risks using enterprise risk framework policies and procedures"
// APQC PCF 8.0, element 16457, definition: "Determining the possibility that a specified undesirable event will occur using established tools, implements, and frameworks. Use risk assessments to determine, for example, whether to undertake a particular venture, what rate of return a particular investment requires, and how to mitigate an activity's potential losses."
// Ours, printed from the slots below, name: "Make the assessment of each function's hold on its risks"
// Ours, printed from the slots below, definition: "Make the assessment of each function's hold on its risks, so that whether each function's hold on its risks is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the policy record and the risk tolerance decision. The evidence is stated by the risk record and the money summary record. What was found is stated by the risk record. Who judges is stated by nothing, because the risk record names who treats a risk and not who judged it. What is done about it is stated by the risk record. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the risk, policy and money summary records. It is held to the risk tolerance record. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_2: Element = {
  id: "11.1.3.2", level: 4, parent: E11_1_3,
  pcf_id: 16457,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "each function's hold on its risks" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Risk }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: Risk }, TEMPLATE_DRAFT),
    by: proposed({ none: "the risk record names who treats a risk and not who judged it" }, TEMPLATE_DRAFT),
    next: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: RiskToleranceDecision, source: E11_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
