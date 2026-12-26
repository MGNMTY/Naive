import { E3_5_1_8 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ContactingAPartyIsAPersonsActControl, Founder } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Contract } from "../../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10192, name: "Close the sale"
// APQC PCF 8.0, element 10192, definition: "Formalizing a sale by reaching an agreement on the terms of the deal. Negotiate on the price and reach a consensus on the terms and conditions."
// Ours, printed from the slots below, name: "Reach the agreement on the final price and terms of a sale"
// Ours, printed from the slots below, definition: "Reach the agreement on the final price and terms of a sale, so that each side knows what it promised about the final price and terms of a sale, and can hold the other to it. Who is bound is stated by the opportunity record and the relationship record. What each side must do is stated by the interaction record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the customer contract record. Whether it is kept is seen from the sales order record and the obligation record. What follows when it is not kept is stated by the customer contract record. It starts when the relationship record is written. It reads the opportunity and relationship records. It is held to the rule that contacting a party is a person's act. The founder performs it. It writes the interaction record."
export const e3_5_1_8_4: Element = {
  id: "3.5.1.8.4", level: 5, parent: E3_5_1_8,
  pcf_id: 10192,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("reach", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Opportunity, words: "the final price and terms of a sale" }, {
    parties: proposed([{ record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    promises: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Contract }, TEMPLATE_DRAFT),
    kept: proposed([{ record: SalesOrder }, { record: Obligation }], TEMPLATE_DRAFT),
    broken: proposed({ record: Contract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ContactingAPartyIsAPersonsActControl, source: E3_5_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
