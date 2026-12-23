// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_4_1_4, E3_5_6, E3_5_7, E3_5_8 } from "./handles.ts";
import { E10_4_3 } from "../../assets/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PlanTemplate } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SalesForecastComputation = owed("sales-forecast", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const GoToMarketPlanDocument = owed("go-to-market-plan", "document-kind", "a document kind with no module yet", "go-to-market plan");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const SalesForecast = owed("sales-forecast", "record-type", "a derived record type with no module yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OfferReadyToLaunch = owed("offer-ready-to-launch", "trigger", "an event with no module yet", "an offer is ready to launch");
const ProductReadyToLaunch = owed("product-ready-to-launch", "trigger", "an event with no module yet", "a product is ready to launch");
const SegmentBecamePrimary = owed("segment-became-primary", "trigger", "an event with no module yet", "a segment becomes primary");

// APQC PCF 8.0, element 21425, name: "Develop go-to-market strategy"
// APQC PCF 8.0, element 21425, definition: "Creation of a plan detailing how a company plans to execute a successful product release and promotion, and ultimately its sale to customers."
// Ours, printed from the slots below, name: "Develop the plan for bringing a product to its first buyers"
// Ours, printed from the slots below, definition: "Develop the plan for bringing a product to its first buyers, so that those who work on bringing a product to its first buyers reach one result by a date, and each knows their part. The result it is meant to reach is stated by the marketing plan record. The work that gets there is stated by the go-to-market plan record and the campaign record. Who does each part is stated by the marketing plan record. By when each part is done is stated by the marketing plan record. The money and hours it may use are stated by the marketing plan record. What it takes for granted is stated by sales forecast, which activity 3.4.1.4 computes and the marketing plan record. Whether it is on course is seen from the marketing plan record. It is approved only by the decision rights record. It starts when a product is ready to launch, an offer is ready to launch or a segment becomes primary. It reads the segment, channel, price list, marketing message, product, validation problem, competitor, product market fit and sales forecast records. It is held to the decision rights and venture phase records. The marketing and sales agent performs it. It writes the marketing plan record. It compiles go-to-market plan."
export const e3_3_8: Element = {
  id: "3.3.8", level: 3, parent: E3_3,
  pcf_id: 21425,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Product, words: "bringing a product to its first buyers" }, {
    result: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    work: proposed([{ record: GoToMarketPlanDocument }, { record: Campaign }], TEMPLATE_DRAFT),
    who: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed([{ computed: SalesForecastComputation, from: E3_4_1_4 }, { record: MarketingPlan }], TEMPLATE_DRAFT),
    progress: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: GoToMarketPlanDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: Channel, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
    { record: SalesForecast, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductReadyToLaunch },
    { kind: "event", ref: OfferReadyToLaunch },
    { kind: "event", ref: SegmentBecamePrimary },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_8,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E10_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
