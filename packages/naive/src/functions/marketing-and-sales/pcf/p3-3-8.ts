// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_5_6, E3_5_7, E3_5_8 } from "./handles.ts";
import { E10_4_3 } from "../../assets/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { GoToMarketPlanDocument } from "../../metamodel/owed-documents.ts";
import { ProductMarketFit, SalesForecast } from "../../metamodel/owed-records.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { OfferReadyToLaunch, ProductReadyToLaunch, SegmentBecamePrimary } from "../../metamodel/owed-triggers.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 21425, name: "Develop go-to-market strategy"
// APQC PCF 8.0, element 21425, definition: "Creation of a plan detailing how a company plans to execute a successful product release and promotion, and ultimately its sale to customers."
export const e3_3_8: Element = {
  id: "3.3.8", level: 3, parent: E3_3,
  pcf_id: 21425,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_5_8,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E10_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
