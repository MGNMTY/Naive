// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, MarketTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { MarketAnatomy } from "../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10101, name: "Understand markets, customers, and capabilities"
// APQC PCF 8.0, element 10101, definition: "Making sense of the market and customers to identify the right opportunities to be capitalized, given the organization's competencies. Discern trends and shifts in the market and customers. Identify the right market opportunities that fit closely with the organization's capabilities and strategy by gathering intelligence on various attributes of different market/customer segments."
// Ours, printed from the slots below, name: "Understand the market of the business's offer"
// Ours, printed from the slots below, definition: "Understand the market of the business's offer, so that the business can choose whom the business's offer serves, and tell whether there are enough of them to live on. Who is in it is stated by the segment record. How many they are, and what they spend, is stated by the segment record and the market analysis record. Which way it moves is stated by the market anatomy record and the market study record. What its customers choose between today is stated by the competitor record. What shows that it is so is stated by the market study record. Its other object is the capability for serving the market, so that the business can do what serving the market asks of it when it is needed. What it lets the business do is stated by the product capability record. How well it can do it today is stated by the product capability record. How well it needs to is stated by the segment record. It rests on the team plan record and the connection record. What the shortfall costs is stated by nothing, because no record puts a cost on what the business cannot do yet. Who answers for it is stated by the product capability record. It starts when the customer stakeholder profile is approved, a study's review date falls due, a segment is added, a segment's size changes or a goal changes. It reads the stakeholder profile, market analysis, industry anatomy, competitor, product, validation interview, sales order, goal, long term strategy, constraints, product capability and product market fit records. It is held to the publication policy, consent rule and decision rights records. The marketing and sales agent performs it. It writes the market anatomy, segment and market study records. It raises a request to add competitor. It computes market share and opportunity value."
export const e3_1: Element = {
  id: "3.1", level: 2, parent: E3,
  pcf_id: 10101,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MarketTemplate, { of: Product, words: "the business's offer" }, {
    customers: proposed({ record: Segment }, TEMPLATE_DRAFT),
    size: proposed([{ record: Segment }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    movement: proposed([{ record: MarketAnatomy }, { record: MarketStudy }], TEMPLATE_DRAFT),
    choices: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(CapabilityTemplate, { of: ProductCapability, words: "serving the market" }, {
      does: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
      level: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
      needed: proposed({ record: Segment }, TEMPLATE_DRAFT),
      rests_on: proposed([{ record: TeamPlan }, { record: Connection }], TEMPLATE_DRAFT),
      shortfall: proposed({ none: "no record puts a cost on what the business cannot do yet" }, TEMPLATE_DRAFT),
      owner: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify the right opportunities to be capitalized", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
