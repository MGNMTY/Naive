// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ConsentControl } from "../../metamodel/owed-controls.ts";
import { RecallNoticeDocument } from "../../metamodel/owed-documents.ts";
import { ProductRegistration, Relationship } from "../../metamodel/owed-records.ts";
import { PressReleaseRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { RecallHazardAssessed } from "../../metamodel/owed-triggers.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 20113, name: "Manage recall related communications"
// APQC PCF 8.0, element 20113, definition: "Handling communications that are related to product recalls."
export const e6_4_3: Element = {
  id: "6.4.3", level: 3, parent: E6_4,
  pcf_id: 20113,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: RecallNoticeDocument, type: "compiled", place: "inside" },
    { record: Recall, type: "stored", place: "inside" },
    { record: PressReleaseRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: RecallHazardAssessed }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
