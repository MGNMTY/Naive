// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_1, E12_1_2 } from "./handles.ts";
import { E2_1_1, E2_2_3 } from "../../products/pcf/handles.ts";
import { E1_2_7 } from "../../strategy/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalystBriefingDocument = owed("analyst-briefing", "document-kind", "a document kind with no module yet", "analyst briefing");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const MarketIntelligenceRequest = owed("market-intelligence", "request", "a request kind with no module yet", "market intelligence");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalystBriefingRequested = owed("analyst-briefing-requested", "trigger", "a request with no module yet", "an analyst covering the market asks for a briefing");
const AnalystFound = owed("analyst-found", "trigger", "an event with no module yet", "an analyst covering the market is found");
const ProductChangeBriefingDue = owed("product-change-briefing-due", "trigger", "a schedule with no module yet", "a product change is due to be told to analysts");
const StrategyChangeBriefingDue = owed("strategy-change-briefing-due", "trigger", "a schedule with no module yet", "a strategy change is due to be told to analysts");

// APQC PCF 8.0, element 11036, name: "Plan, build, and manage analyst relations"
// APQC PCF 8.0, element 11036, definition: "Creating and maintaining long-term relations with analysts. Involve analysts in strategy and product decisions in order to elicit valuable information."
// Ours, printed from the slots below, name: "Build and keep the relationship with the analysts who cover the market"
// Ours, printed from the slots below, definition: "Build and keep the relationship with the analysts who cover the market, so that the analysts who cover the market and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record and a market intelligence request that process 12.1.2 raises. What the business owes them is stated by nothing, because nothing is signed with an analyst, so no promise to one is on record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the meeting record and the disclosure record. How it stands now is seen from the relationship record. It starts when an analyst covering the market is found, an analyst covering the market asks for a briefing, a product change is due to be told to analysts or a strategy change is due to be told to analysts. It reads the stakeholder profile, product, competitor, industry anatomy, market analysis, value proposition and strategy brief records. It is held to the publication policy record. The external relationships agent performs it. It writes the relationship, meeting and disclosure records. It raises a market intelligence request. It compiles analyst briefing."
export const e12_1_2: Element = {
  id: "12.1.2", level: 3, parent: E12_1,
  pcf_id: 11036,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("build and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "the analysts who cover the market" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed([{ record: StakeholderProfile }, { request: MarketIntelligenceRequest, raised_by: E12_1_2 }], TEMPLATE_DRAFT),
    owed: proposed({ none: "nothing is signed with an analyst, so no promise to one is on record" }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Disclosure }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: AnalystBriefingDocument, type: "compiled", place: "inside" },
    { record: MarketIntelligenceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: ValueProposition, place: "inside" },
    { record: StrategyBrief, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AnalystFound },
    { kind: "request", ref: AnalystBriefingRequested },
    { kind: "schedule", ref: ProductChangeBriefingDue },
    { kind: "schedule", ref: StrategyChangeBriefingDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("elicit valuable information", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: proposed([{"to":E2_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E2_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
