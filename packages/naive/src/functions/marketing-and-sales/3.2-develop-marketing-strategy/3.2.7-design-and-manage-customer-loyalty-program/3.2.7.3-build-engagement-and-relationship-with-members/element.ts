import { E3_2_7, E3_2_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, LoyaltyPerformanceComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { LoyaltyEntry } from "../../../../../records/types/loyalty-entry.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 18926, name: "Build engagement and relationship with members"
// APQC PCF 8.0, element 18926, definition: "Building deeper relationships between a customer and a brand in order to promote customer loyalty and derive repeat business. Besides making frequent purchases, highly engaged customers refer family, friends and colleagues to make purchases as well, consume and re-broadcast promotional materials, provide feedback to the purchases they make and do not support competing brands."
// Ours, printed from the slots below, name: "Build the relationship with members of the loyalty program"
// Ours, printed from the slots below, definition: "Build the relationship with members of the loyalty program, so that members of the loyalty program and the business both keep getting what they stay for. The other side is stated by the customer account record and the relationship record. What the business gets from it is stated by the sales order record. What the business owes them is stated by the loyalty program record and the obligation record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from loyalty performance, which activity 3.2.7.4 computes. It starts when the loyalty program record is written or the customer account record is written. It reads the loyalty program, customer account and relationship records. It is held to the publication policy and decision rights records. The founder performs it. It writes the interaction and loyalty entry records."
export const e3_2_7_3: Element = {
  id: "3.2.7.3", level: 4, parent: E3_2_7,
  pcf_id: 18926,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("build", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: CustomerAccount, words: "members of the loyalty program" }, {
    party: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    gives: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    owed: proposed([{ record: LoyaltyProgram }, { record: Obligation }], TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Interaction, type: "stored", place: "inside" },
    { record: LoyaltyEntry, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("promote customer loyalty", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
