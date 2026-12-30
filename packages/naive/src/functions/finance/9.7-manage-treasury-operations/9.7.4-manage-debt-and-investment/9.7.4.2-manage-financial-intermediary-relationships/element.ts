import { E9_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { CreditReview } from "../../../../../records/types/credit-review.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Investor } from "../../../../../records/types/investor.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Raise } from "../../../../../records/types/raise.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10908, name: "Manage financial intermediary relationships"
// APQC PCF 8.0, element 10908, definition: "Maintaining smooth relations with financial investment banks that help availing loans and services."
// Ours, printed from the slots below, name: "Build the relationship with each lender or broker"
// Ours, printed from the slots below, definition: "Build the relationship with each lender or broker, so that each lender or broker and the business both keep getting what they stay for. The other side is stated by the party record and the partner record. What the business gets from it is stated by the financial instrument record and the raise record. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by the partner record. What has passed between them is stated by the interaction record. How it stands now is seen from the partner record. It starts when the policy record is written. It reads the party, partner, raise, investor, policy, decision record and request records. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It writes the decision record, request and credit review records."
export const e9_7_4_2: Element = {
  id: "9.7.4.2", level: 4, parent: E9_7_4,
  pcf_id: 10908,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Partner, words: "each lender or broker" }, {
    party: proposed([{ record: Party }, { record: Partner }], TEMPLATE_DRAFT),
    gives: proposed([{ record: FinancialInstrument }, { record: Raise }], TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Partner }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ record: Partner }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: CreditReview, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Party, place: "inside" },
    { record: Partner, place: "inside" },
    { record: Raise, place: "inside" },
    { record: Investor, place: "inside" },
    { record: Policy, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Request, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
