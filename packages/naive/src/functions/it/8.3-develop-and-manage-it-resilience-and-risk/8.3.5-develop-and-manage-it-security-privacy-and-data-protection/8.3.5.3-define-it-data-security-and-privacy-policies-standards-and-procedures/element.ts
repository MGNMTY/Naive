import { E8_3_5, E8_3_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DataProtectionGovernanceDecision, ItAgent, ItSecurityReviewComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 20738, name: "Define IT data security and privacy policies, standards, and procedures"
// APQC PCF 8.0, element 20738, definition: "Outlining and establishing policies, regulations, standards, and procedures for IT data security and privacy."
// Ours, printed from the slots below, name: "Write the policy on the handling of private and secret data"
// Ours, printed from the slots below, definition: "Write the policy on the handling of private and secret data, so that every case of the handling of private and secret data is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from it security review, which activity 8.3.5.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for handling private and secret data, so that handling private and secret data comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the data protection governance decision. What comes out is stated by the process record. Whether it goes right is seen from it security review, which activity 8.3.5.4 computes. Who answers for it is stated by the process record. It starts when the data protection governance decision is taken. It reads the obligation, policy and data protection governance records. It is held to the decision rights record. The IT agent performs it. It writes the policy record."
export const e8_3_5_3: Element = {
  id: "8.3.5.3", level: 4, parent: E8_3_5,
  pcf_id: 20738,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "the handling of private and secret data" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Process, words: "handling private and secret data" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed({ record: Process }, TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed([{ record: Policy }, { decision: DataProtectionGovernanceDecision }], TEMPLATE_DRAFT),
      result: proposed({ record: Process }, TEMPLATE_DRAFT),
      watched: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: DataProtectionGovernanceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
