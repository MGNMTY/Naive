import { E3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, SalesResourceAllocationDecision } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11523, name: "Create strategic and tactical sales plans by customer"
// APQC PCF 8.0, element 11523, definition: "Establishing long term customer sales plans to assess current sales and to determine future sales objectives, strategies for achieving the goals, and available resources."
// Ours, printed from the slots below, name: "Create the plan for sales to each customer over the coming years"
// Ours, printed from the slots below, definition: "Create the plan for sales to each customer over the coming years, so that those who work on sales to each customer over the coming years reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer account record. The work that gets there is stated by the customer account record. Who does each part is stated by the sales resource allocation decision. By when each part is done is stated by the customer account record. The money and hours it may use are stated by nothing, because no record says how much money and time one customer's sales plan may use. What it takes for granted is stated by nothing, because no record says what a customer's sales plan takes for granted. Whether it is on course is seen from the sales order record. It is approved only by the decision rights record. It starts when the relationship record is written. It reads the customer account, relationship and product records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the customer account record."
export const e3_4_2_11: Element = {
  id: "3.4.2.11", level: 4, parent: E3_4_2,
  pcf_id: 11523,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerAccount, words: "sales to each customer over the coming years" }, {
    result: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    work: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    who: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says how much money and time one customer's sales plan may use" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a customer's sales plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: CustomerAccount, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess current sales and to determine future sales objectives , strategies for achieving the goals , and available resources", DEFINITION_CUE, 0.94),
  arrows: derived(readersOfWhatItWrites),
};
