import { E3_2_7, E3_3_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CustomerTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerMeasuresComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Consent } from "../../../../../records/types/consent.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { Relationship } from "../../../../../records/types/relationship.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 18925, name: "Acquire members to customer loyalty program"
// APQC PCF 8.0, element 18925, definition: "Convincing customers to register their personal information with the company and be assigned a unique identifier that they use when making purchases. The identifier makes it easier for the company to track customer purchases. Customers are rewarded by various incentives that encourage repeat business [20007]."
// Ours, printed from the slots below, name: "Enroll each customer of the loyalty program"
// Ours, printed from the slots below, definition: "Enroll each customer of the loyalty program, so that the business knows whom the loyalty program serves, and gives them reason to stay. Who they are is stated by the customer account record and the relationship record. What they need is stated by nothing, because a customer account does not say what a member wants from the program. What they have bought is stated by the sales order record. What they are worth to the business is seen from customer measures, which activity 3.3.5.1 computes. How content they are is seen from nothing, because no record says how content a member is with the program. What they were promised is stated by the loyalty program record. It starts when the loyalty program record is written. It reads the loyalty program, customer account, relationship, segment and channel records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the campaign, customer account and consent records."
export const e3_2_7_2: Element = {
  id: "3.2.7.2", level: 4, parent: E3_2_7,
  pcf_id: 18925,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("enroll", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerTemplate, { of: CustomerAccount, words: "the loyalty program" }, {
    who: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ none: "a customer account does not say what a member wants from the program" }, TEMPLATE_DRAFT),
    bought: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    worth: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_1 }, TEMPLATE_DRAFT),
    content: proposed({ none: "no record says how content a member is with the program" }, TEMPLATE_DRAFT),
    promised: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Campaign, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Channel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
