import { BUSINESS } from "../../../../core/element-id.ts";
import { E3, E3_3_5, E3_5 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CustomerTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CommitAndEndAreAPersonsActsControl, CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent, SalesOrderAccepted, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { CustomerMerge } from "../../../../records/types/customer-merge.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const OpportunityWon = owed("opportunity-won", "trigger", "an event with no module yet", "an opportunity is won");
const KeyAccountPlanReviewDue = owed("key-account-plan-review-due", "trigger", "a schedule with no module yet", "a key account plan's review falls due");

// APQC PCF 8.0, element 10183, name: "Manage customers and accounts"
// APQC PCF 8.0, element 10183, definition: "Managing the customer's expectations, with the intent of responsibly increasing the sale of the organization's products/services. Create a systematic method for governing sales, using sales forecasts and customer management measures. Develop a blueprint to manage relationships with customers and the data it holds on them, as well as the sale of its products/services to these customers. Devise a recipe for handling the organization's key customers in order to manage their expectations with tact and responsibility while maximizing revenue."
// Ours, printed from the slots below, name: "Look after each customer of the product range"
// Ours, printed from the slots below, definition: "Look after each customer of the product range, so that the business knows whom the product range serves, and gives them reason to stay. Who they are is stated by the relationship record and the customer account record. What they need is stated by the stakeholder profile record. What they have bought is stated by the sales order record. What they are worth to the business is seen from customer measures, which process 3.3.5 computes and the sales order record. How content they are is seen from customer measures, which process 3.3.5 computes and the support case record. What they were promised is stated by the contract record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the opportunity, sales order, relationship, support case, service engagement and customer measures records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the customer account, relationship, decision record, interaction, customer merge, contract and ranking records."
export const e3_5_2: Element = {
  id: "3.5.2", level: 3, parent: E3_5,
  pcf_id: 10183,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("look after", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerTemplate, { of: Relationship, words: "the product range" }, {
    who: proposed([{ record: Relationship }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    bought: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    worth: proposed([{ computed: CustomerMeasuresComputation, from: E3_3_5 }, { record: SalesOrder }], TEMPLATE_DRAFT),
    content: proposed([{ computed: CustomerMeasuresComputation, from: E3_3_5 }, { record: SupportCase }], TEMPLATE_DRAFT),
    promised: proposed({ record: Contract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: CustomerMerge, type: "stored", place: "inside" },
    { record: Contract, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: CommitAndEndAreAPersonsActsControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: OpportunityWon },
    { kind: "event", ref: SalesOrderAccepted },
    { kind: "schedule", ref: KeyAccountPlanReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
