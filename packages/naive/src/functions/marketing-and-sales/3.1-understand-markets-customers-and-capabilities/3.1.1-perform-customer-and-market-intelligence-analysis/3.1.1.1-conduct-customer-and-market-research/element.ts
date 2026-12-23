import { E3_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsentLimitsControl, MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 10108, name: "Conduct customer and market research"
// APQC PCF 8.0, element 10108, definition: "Carrying out research studies to understand the behavior of customers and the realities of the market. Undertake research to understand the market conditions as well as the characteristics, drives, and desires of prospective customers. Gather highly contextualized intelligence through primary and secondary research methods, with the objective of gaining insights over how to best seize a market opportunity. Consider assistance from professional research services."
// Ours, printed from the slots below, name: "Gather the knowledge about customers and what drives them to buy"
// Ours, printed from the slots below, definition: "Gather the knowledge about customers and what drives them to buy, so that what was learned about customers and what drives them to buy is used by those who were not there. What was learned is stated by the market study record. That it is so is shown by the market study record and the validation interview record. When it applies is stated by the market study record. Who knows it is stated by nothing, because a market study does not name who carried it out. Others find it through the market study record and the segment record. When it stops being true is stated by nothing, because a market study has no date on which its findings stop counting. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the stakeholder profile, market analysis, validation interview and sales order records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_1_1: Element = {
  id: "3.1.1.1", level: 4, parent: E3_1_1,
  pcf_id: 10108,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: MarketStudy, words: "customers and what drives them to buy" }, {
    learned: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: MarketStudy }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    applies: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    holder: proposed({ none: "a market study does not name who carried it out" }, TEMPLATE_DRAFT),
    reached: proposed([{ record: MarketStudy }, { record: Segment }], TEMPLATE_DRAFT),
    stale_when: proposed({ none: "a market study has no date on which its findings stop counting" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_1_1 },
    { ref: ConsentLimitsControl, source: E3_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand the behavior of customers and the realities of the market", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
