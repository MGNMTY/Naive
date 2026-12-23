import { E3_1_1_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { KnowledgeTemplate, NeedTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ConsentLimitsControl, MarketingAndSalesAgent, StakeholderProfile } from "../../../../../shared/owed.ts";
import { MarketStudy } from "../../../../../../records/types/market-study.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";
import { ValidationInterview } from "../../../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 10114, name: "Understand consumer needs and historical behaviors"
// APQC PCF 8.0, element 10114, definition: "Identifying the factors that drive the targeted market segment. Model customer purchasing patterns and forecast their future purchasing behavior."
// Ours, printed from the slots below, name: "Understand each need of the customers in a chosen group"
// Ours, printed from the slots below, definition: "Understand each need of the customers in a chosen group, so that the business can tell which needs of the customers in a chosen group are worth meeting, and when one has been met. Who has it is stated by the stakeholder profile record. What is lacking is stated by the validation interview record. Whether it is needed or wanted is stated by nothing, because no record says whether a customer needs a thing or only wants it. How often it is felt, and what it costs, is stated by the validation problem record. How it is met today is stated by the validation interview record. That it is real is shown by the validation interview record and the market study record. What would count as met is stated by nothing, because no record says what a customer would count as the need being met. Its other object is the knowledge about what customers have bought so far, so that what was learned about what customers have bought so far is used by those who were not there. What was learned is stated by the market study record. That it is so is shown by the sales order record. When it applies is stated by the market study record. Who knows it is stated by nothing, because a market study does not name who carried it out. Others find it through the market study record. When it stops being true is stated by nothing, because a market study has no date on which its findings stop counting. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the stakeholder profile, validation interview and sales order records. It is held to the consent rule record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_1_1_1: Element = {
  id: "3.1.1.1.1", level: 5, parent: E3_1_1_1,
  pcf_id: 10114,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.49), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: StakeholderProfile, words: "the customers in a chosen group" }, {
    who: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    lack: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether a customer needs a thing or only wants it" }, TEMPLATE_DRAFT),
    weight: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    met_today: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: MarketStudy }], TEMPLATE_DRAFT),
    met_when: proposed({ none: "no record says what a customer would count as the need being met" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(KnowledgeTemplate, { of: SalesOrder, words: "what customers have bought so far" }, {
      learned: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
      shown_by: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
      applies: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
      holder: proposed({ none: "a market study does not name who carried it out" }, TEMPLATE_DRAFT),
      reached: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
      stale_when: proposed({ none: "a market study has no date on which its findings stop counting" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E3_1_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
