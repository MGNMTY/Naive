import { E9_7_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, TreasuryPolicyControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10899, name: "Manage and oversee banking relationships"
// APQC PCF 8.0, element 10899, definition: "Maintaining and directing the course of relationships with banking partners."
// Ours, printed from the slots below, name: "Manage the relationship with each bank"
// Ours, printed from the slots below, definition: "Manage the relationship with each bank, so that each bank and the business both keep getting what they stay for. The other side is stated by the relationship record. What the business gets from it is stated by the money account record. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record. It starts when the bank sync runs, the intake of a new business is finished or a cash line crosses a threshold. It reads the relationship and money account records. It is held to the treasury policy record. The founder performs it. It writes the money account record."
export const e9_7_2_7: Element = {
  id: "9.7.2.7", level: 4, parent: E9_7_2,
  pcf_id: 10899,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "each bank" }, {
    party: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gives: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MoneyAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
