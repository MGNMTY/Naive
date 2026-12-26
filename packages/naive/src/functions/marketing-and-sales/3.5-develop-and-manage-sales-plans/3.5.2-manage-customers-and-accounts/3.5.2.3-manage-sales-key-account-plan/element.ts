import { E3_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20014, name: "Manage sales/key account plan"
// APQC PCF 8.0, element 20014, definition: "Handling the accounts of important clients."
// Ours, printed from the slots below, name: "Track the performance of each key customer's plan"
// Ours, printed from the slots below, definition: "Track the performance of each key customer's plan, so that where each key customer's plan falls short is seen while there is still time to act. What was expected is stated by the customer account record. What happened is stated by the sales order record, the support case record and the service engagement record. How far apart the two are is the customer account record. Why they differ is stated by the support case record and the service engagement record. What is done about it is stated by the customer account record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the customer account, opportunity, sales order, support case and service engagement records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the interaction and customer account records."
export const e3_5_2_3: Element = {
  id: "3.5.2.3", level: 4, parent: E3_5_2,
  pcf_id: 20014,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: CustomerAccount, words: "each key customer's plan" }, {
    expected: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: SupportCase }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    gap: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    causes: proposed([{ record: SupportCase }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    answer: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
