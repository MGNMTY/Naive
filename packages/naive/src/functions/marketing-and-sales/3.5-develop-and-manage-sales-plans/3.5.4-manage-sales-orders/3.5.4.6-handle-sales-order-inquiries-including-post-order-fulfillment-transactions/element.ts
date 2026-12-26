import { E3_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10200, name: "Handle sales order inquiries including post-order fulfillment transactions"
// APQC PCF 8.0, element 10200, definition: "Attending to any queries received from the customers, even after a sales order has been serviced. Deploy ad hoc personnel for managing these enquiries."
// Ours, printed from the slots below, name: "Handle each request for help or news about an order"
// Ours, printed from the slots below, definition: "Handle each request for help or news about an order, so that whoever asks for help or news about an order gets a fair answer in time. Who asks is stated by the interaction record. What is asked is stated by the interaction record. What entitles them to it is stated by the sales order record and the customer contract record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the interaction record and the sales order record. It starts when the customer account record is written. It reads the sales order, interaction, customer account, customer contract and service engagement records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the interaction and sales order records."
export const e3_5_4_6: Element = {
  id: "3.5.4.6", level: 4, parent: E3_5_4,
  pcf_id: 10200,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("handle", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SalesOrder, words: "help or news about an order" }, {
    asker: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    asked: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SalesOrder }, { record: Contract }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Interaction }, { record: SalesOrder }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: SalesOrder, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Contract, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
