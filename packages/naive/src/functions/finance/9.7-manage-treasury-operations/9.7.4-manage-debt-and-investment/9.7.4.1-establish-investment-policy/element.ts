import { E9_7_4, E9_7_4_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, IssuerExposureComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { FundThesis } from "../../../../../records/types/fund-thesis.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 14079, name: "Establish investment policy"
// APQC PCF 8.0, element 14079, definition: "Developing and instituting principles that the organization ill use in making investments."
// Ours, printed from the slots below, name: "Set the policy on what the business may invest in and how much it may risk"
// Ours, printed from the slots below, definition: "Set the policy on what the business may invest in and how much it may risk, so that every case of what the business may invest in and how much it may risk is decided the same way, without asking each time. The rules are stated by the policy record and the fund thesis record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from issuer exposure, which activity 9.7.4.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the goal, risk and money summary records. It is held to the decision rights record. The finance agent performs it. It writes the policy and fund thesis records."
export const e9_7_4_1: Element = {
  id: "9.7.4.1", level: 4, parent: E9_7_4,
  pcf_id: 14079,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: FinancialInstrument, words: "what the business may invest in and how much it may risk" }, {
    rules: proposed([{ record: Policy }, { record: FundThesis }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: IssuerExposureComputation, from: E9_7_4_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: FundThesis, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Risk, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
