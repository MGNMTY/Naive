// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_1 } from "./handles.ts";
import { E2_1_1, E2_2_3 } from "../../products/pcf/handles.ts";
import { E1_2_7 } from "../../strategy/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AnalystBriefingDocument } from "../../metamodel/owed-documents.ts";
import { Relationship, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { MarketIntelligenceRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { AnalystBriefingRequested, AnalystFound, ProductChangeBriefingDue, StrategyChangeBriefingDue } from "../../metamodel/owed-triggers.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 11036, name: "Plan, build, and manage analyst relations"
// APQC PCF 8.0, element 11036, definition: "Creating and maintaining long-term relations with analysts. Involve analysts in strategy and product decisions in order to elicit valuable information."
export const e12_1_2: Element = {
  id: "12.1.2", level: 3, parent: E12_1,
  pcf_id: 11036,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("elicit valuable information", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: proposed([{"to":E2_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E2_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
