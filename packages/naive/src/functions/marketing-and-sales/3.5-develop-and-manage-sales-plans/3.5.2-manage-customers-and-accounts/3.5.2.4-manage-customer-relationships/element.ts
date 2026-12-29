import { E3_5_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CommitAndEndAreAPersonsActsControl, Founder } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

export const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11174, name: "Manage customer relationships"
// APQC PCF 8.0, element 11174, definition: "Managing the organization's relationship with its customers, by systematically coordinating interactions over multiple touch points, on a regular basis. Coordinate the organization's efforts to reach out to its customers. Create and manage effective touch points for interactions from the customers, which could include emails, social-media interactions, newsletters, and direct conversations."
// Ours, printed from the slots below, name: "Keep up the relationship with each customer"
// Ours, printed from the slots below, definition: "Keep up the relationship with each customer, so that each customer and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the sales order record. What the business owes them is stated by the contract record and the service engagement record. Who speaks to them, and how often, is stated by the customer account record. What has passed between them is stated by the interaction record and the support case record. How it stands now is seen from the relationship record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the relationship, sales order, support case, service engagement and interaction records. It is held to the rule that committing and ending are a person's acts. The founder performs it. It writes the interaction, relationship, customer account and contract records."
export const e3_5_2_4: Element = {
  id: "3.5.2.4", level: 4, parent: E3_5_2,
  pcf_id: 11174,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "each customer" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    owed: proposed([{ record: Contract }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    contact: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    history: proposed([{ record: Interaction }, { record: SupportCase }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Contract, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CommitAndEndAreAPersonsActsControl, source: E3_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
