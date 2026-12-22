// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_4_1_3, E3_5, E3_5_1_6 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { PlanTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PipelineComputation = owed("pipeline", "computation", "a computation with no module yet");
const SalesForecastComputation = owed("sales-forecast", "computation", "a computation with no module yet");
const SalesResourceAllocationDecision = owed("sales-resource-allocation", "decision", "a decision kind with no module yet", "sales resource allocation");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10105, name: "Develop and manage sales plans"
// APQC PCF 8.0, element 10105, definition: "Selling products/services. Set appropriate customer expectations. Work with customers using the same schedule that product/service development, production, and customer service functions follow. Manage sales personnel and sales partnerships/alliances. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the plan for taking buyers from first interest to delivery"
// Ours, printed from the slots below, definition: "Run the plan for taking buyers from first interest to delivery, so that those who work on taking buyers from first interest to delivery reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the opportunity record and the customer account record. Who does each part is stated by the sales resource allocation decision. By when each part is done is stated by the opportunity record and the customer account record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by sales forecast, which activity 3.4.1.3 computes. Whether it is on course is seen from pipeline, which activity 3.5.1.6 computes and the sales order record. It is approved only by the decision rights record. It starts when a lead arrives, inbound, from a campaign or by referral, the daily or weekly pipeline review falls due, an opportunity is won, a sales order is accepted, a key account plan's review falls due, a request for a proposal arrives, a request for a quote arrives, a qualified opportunity asks for a price, a customer accepts a quote, a customer places an order directly, a partner agreement is signed, a partner's review falls due, a buyer buys at an outlet, a field visit is held, a buyer completes an online purchase or the site's path changes. It reads the segment, campaign, channel, goal, customer measures, product capability, team plan, risk, money summary, profitability, service offer, service engagement, obligation, partner agreement, publish terms, stakeholder profile, competitor, customer journey, marketing sitemap, marketing message, marketing content, price list, product, support case and site presence records. It is held to the decision rights, publication policy and publish gate records, the rule that no record holds contact details, the rule that committing and ending are a person's acts, the rule that a quote past its validity date expires, the rule that only a person accepts an order or commits a relationship and the rule that contacting a party is a person's act. The marketing and sales agent performs it. It writes the quote, customer contract, customer account, relationship, interaction, opportunity and sales order records. It records the sales resource allocation and issue quote decisions. It raises an offer, requirement or staffing request and a request to fulfil order. It computes pipeline, availability and partner results. It compiles proposal."
export const e3_5: Element = {
  id: "3.5", level: 2, parent: E3,
  pcf_id: 10105,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: E3_5, words: "taking buyers from first interest to delivery" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ record: Opportunity }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    who: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
    dates: proposed([{ record: Opportunity }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: PipelineComputation, from: E3_5_1_6 }, { record: SalesOrder }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
