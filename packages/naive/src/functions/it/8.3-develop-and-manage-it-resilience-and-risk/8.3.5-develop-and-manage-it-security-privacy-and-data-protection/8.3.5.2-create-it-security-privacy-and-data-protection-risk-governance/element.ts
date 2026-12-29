import { E8_3_5, E8_3_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { Governance } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DataProtectionGovernanceDecision, Founder, ItSecurityReview, ItSecurityReviewComputation } from "../../../../shared/owed.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20737, name: "Create IT security, privacy, and data protection risk governance"
// APQC PCF 8.0, element 20737, definition: "Defining and managing organization's approach to governing IT security and ensuring the privacy of data flows throughout the organization. Establish and manage tools to support the governance process in order to avoid misuse of information and breach of organizational privacy."
// Ours, printed from the slots below, name: "Set up the governance of the protection of company data"
// Ours, printed from the slots below, definition: "Set up the governance of the protection of company data, so that decisions about the protection of company data are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the data protection governance decision. Who holds each decision is stated by the decision rights record. Each decision is held to the obligation record and the policy record. Whether the rules are kept is seen from it security review, which activity 8.3.5.4 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the it security review record is written. It reads the obligation, policy, it security review, decision rights and people records. It is held to the decision rights record. The founder performs it. It writes the decision record, decision rights and request records. It records the data protection governance decision."
export const e8_3_5_2: Element = {
  id: "8.3.5.2", level: 4, parent: E8_3_5,
  pcf_id: 20737,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: DataProtectionGovernanceDecision, words: "the protection of company data" }, {
    decisions: proposed({ decision: DataProtectionGovernanceDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    watching: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataProtectionGovernanceDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItSecurityReview, place: "inside" },
    { record: DecisionRights, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid misuse of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
