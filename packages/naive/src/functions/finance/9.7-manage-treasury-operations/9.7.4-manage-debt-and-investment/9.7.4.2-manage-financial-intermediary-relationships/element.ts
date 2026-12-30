import { E9_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CommitRelationshipRequest, FinanceAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CreditReview } from "../../../../../records/types/credit-review.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Raise } from "../../../../../records/types/raise.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10908, name: "Manage financial intermediary relationships"
// APQC PCF 8.0, element 10908, definition: "Maintaining smooth relations with financial investment banks that help availing loans and services."
// Ours, printed from the slots below, name: "Build the relationship with each lender or broker"
// Ours, printed from the slots below, definition: "Build the relationship with each lender or broker, so that each lender or broker and the business both keep getting what they stay for. The other side is stated by the relationship record. What the business gets from it is stated by the financial instrument record and the raise record. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the relationship and raise records. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It writes the credit review record. It raises a request to commit a relationship with an investor, lender or intermediary."
export const e9_7_4_2: Element = {
  id: "9.7.4.2", level: 4, parent: E9_7_4,
  pcf_id: 10908,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "each lender or broker" }, {
    party: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gives: proposed([{ record: FinancialInstrument }, { record: Raise }], TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CommitRelationshipRequest, type: "stored", place: "inside" },
    { record: CreditReview, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Raise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
