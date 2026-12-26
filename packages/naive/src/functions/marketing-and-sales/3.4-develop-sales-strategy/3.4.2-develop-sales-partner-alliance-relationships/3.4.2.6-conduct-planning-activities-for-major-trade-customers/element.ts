import { E3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerAccount, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11466, name: "Conduct planning activities for major trade customers"
// APQC PCF 8.0, element 11466, definition: "Arranging meetings with trade partners to coordinate logistics, manage critical resources, resolve bottlenecks, and schedule urgent or time-sensitive matters."
// Ours, printed from the slots below, name: "Agree the plan for supply and promotion with each major reseller"
// Ours, printed from the slots below, definition: "Agree the plan for supply and promotion with each major reseller, so that those who work on supply and promotion with each major reseller reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer account record. The work that gets there is stated by the customer account record and the campaign record. Who does each part is stated by nothing, because no record says which side does each part of a reseller's plan. By when each part is done is stated by the customer account record and the campaign record. The money and hours it may use are stated by the campaign record. What it takes for granted is stated by nothing, because no record says what a reseller's plan takes for granted. Whether it is on course is seen from the sales order record. It is approved only by the decision rights record. It starts when the relationship record is written or the campaign record is written. It reads the customer account, relationship, campaign, customer and sales order records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the customer account and meeting records."
export const e3_4_2_6: Element = {
  id: "3.4.2.6", level: 4, parent: E3_4_2,
  pcf_id: 11466,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("agree", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerAccount, words: "supply and promotion with each major reseller" }, {
    result: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    work: proposed([{ record: CustomerAccount }, { record: Campaign }], TEMPLATE_DRAFT),
    who: proposed({ none: "no record says which side does each part of a reseller's plan" }, TEMPLATE_DRAFT),
    dates: proposed([{ record: CustomerAccount }, { record: Campaign }], TEMPLATE_DRAFT),
    cost: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a reseller's plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Customer, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to coordinate logistics", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
