import { E3_4_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, TradeCalendarDocument } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 11468, name: "Communicate planning information to customer teams"
// APQC PCF 8.0, element 11468, definition: "Sending invitations and distributing information about upcoming events to customer teams and other involved entities."
// Ours, printed from the slots below, name: "Send the communication about the shared sales and promotion plan"
// Ours, printed from the slots below, definition: "Send the communication about the shared sales and promotion plan, so that the people the shared sales and promotion plan matters to know what they need to know, in time to use it. Whom it is for is stated by the customer account record. What it says is stated by the customer account record and the trade calendar record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the interaction record. It goes out only once approved by the publication policy record. It starts when the trade calendar record is written or the campaign record is written. It reads the customer account, trade calendar, campaign and customer records. It is held to the publication policy record. The founder performs it. It writes the customer account and interaction records."
export const e3_4_2_12: Element = {
  id: "3.4.2.12", level: 4, parent: E3_4_2,
  pcf_id: 11468,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: CustomerAccount, words: "the shared sales and promotion plan" }, {
    audience: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    message: proposed([{ record: CustomerAccount }, { record: TradeCalendarDocument }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: TradeCalendarDocument, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Customer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
