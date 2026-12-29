import { E3_5_4_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10203, name: "Modify involved party details"
// APQC PCF 8.0, element 10203, definition: "Altering information about involved parties."
// Ours, printed from the slots below, name: "Make each change to what is on record about a person or company on an account"
// Ours, printed from the slots below, definition: "Make each change to what is on record about a person or company on an account, so that what is on record about a person or company on an account is altered on purpose, and what depended on the old way still works. What is altered is stated by the customer account record. Why it is made is stated by the interaction record. Whom and what it touches is stated by the customer account record and the relationship record. What could go wrong is stated by nothing, because no record says what a wrong change to an account could upset. How it is undone is stated by nothing, because no record says how a change to an account is undone. It is approved only by the decision rights record. That it took hold is shown by the customer account record. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_3: Element = {
  id: "3.5.4.2.3", level: 5, parent: E3_5_4_2,
  pcf_id: 10203,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: CustomerAccount, words: "what is on record about a person or company on an account" }, {
    from_to: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    reason: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    touches: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a wrong change to an account could upset" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change to an account is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
