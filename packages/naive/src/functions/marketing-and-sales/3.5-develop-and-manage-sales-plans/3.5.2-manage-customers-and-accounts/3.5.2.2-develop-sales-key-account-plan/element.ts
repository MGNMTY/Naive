import { E3_3_5, E3_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent, SalesResourceAllocationDecision } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11173, name: "Develop sales/key account plan"
// APQC PCF 8.0, element 11173, definition: "Creating a plan for managing the accounts of key customers in order to better maintain relationships with them. Chart a scheme for managing sales. Create a plan for administering accounts of the significant and most important customers of the organization. Coordinate the accounts of principal clients."
// Ours, printed from the slots below, name: "Develop the plan for keeping and growing each key customer"
// Ours, printed from the slots below, definition: "Develop the plan for keeping and growing each key customer, so that those who work on keeping and growing each key customer reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer account record. The work that gets there is stated by the customer account record and the opportunity record. Who does each part is stated by the sales resource allocation decision. By when each part is done is stated by the customer account record. The money and hours it may use are stated by nothing, because no record says how much one key customer's plan may cost. What it takes for granted is stated by the relationship record and customer measures, which process 3.3.5 computes. Whether it is on course is seen from the sales order record and customer measures, which process 3.3.5 computes. It is approved only by the decision rights record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the customer account, relationship, opportunity and customer measures records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_2: Element = {
  id: "3.5.2.2", level: 4, parent: E3_5_2,
  pcf_id: 11173,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerAccount, words: "keeping and growing each key customer" }, {
    result: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    work: proposed([{ record: CustomerAccount }, { record: Opportunity }], TEMPLATE_DRAFT),
    who: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says how much one key customer's plan may cost" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Relationship }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    progress: proposed([{ record: SalesOrder }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: CustomerAccount, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
