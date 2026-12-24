import { E3_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PositioningTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile, TypefaceAndImageLicencesControl } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 11447, name: "Define brand equity position"
// APQC PCF 8.0, element 11447, definition: "Establishing the desired brand value, differentiation, and market perception relative to competitors and target audiences, including the attributes and associations the brand is intended to represent."
// Ours, printed from the slots below, name: "Define the positioning of the brand as a whole"
// Ours, printed from the slots below, definition: "Define the positioning of the brand as a whole, so that the customers the brand as a whole is for know why to choose it over the alternatives. Which customers it speaks to is stated by the marketing design system record. The need it speaks to is stated by the stakeholder profile record. What it promises them is stated by the marketing message record and the values record. What they would choose otherwise is stated by the competitor record. Why they should believe it is stated by the value proposition record. How it is recognized is stated by the marketing brand record. It starts when the marketing design system record is written. It reads the marketing design system, values, stakeholder profile, competitor and marketing message records. It is held to the publication policy and typeface and image licences records. The marketing and sales agent performs it. It writes the marketing brand record."
export const e3_2_2_3: Element = {
  id: "3.2.2.3", level: 4, parent: E3_2_2,
  pcf_id: 11447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: MarketingBrand, words: "the brand as a whole" }, {
    for: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    promise: proposed([{ record: MarketingMessage }, { record: Values }], TEMPLATE_DRAFT),
    instead_of: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    proof: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingBrand, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingDesignSystem, place: "inside" },
    { record: Values, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_2 },
    { ref: TypefaceAndImageLicencesControl, source: E3_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
