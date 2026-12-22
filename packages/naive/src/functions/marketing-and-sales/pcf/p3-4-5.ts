// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_4 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CustomerManagementMeasuresDecision } from "../../metamodel/owed-decisions.ts";
import { ProductMarketFit, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { CustomerMeasuresStoppedExplainingResults, SegmentBecamePrimary } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10133, name: "Establish customer management measures"
// APQC PCF 8.0, element 10133, definition: "Identifying the appropriate measures that can represent key attributes of the customer management function. Select measures to track customer activity, feedback, satisfaction, organizational responsiveness to customer needs, and general data on how the organization is managing customer accounts, leads, and contacts. Build on customer and market intelligence to identify metrics gauging aspects related to customer management. Select measures based on the nature of the business, the type and size of customer base, strategic goals, and the model used to structure sales and customer relationships."
export const e3_4_5: Element = {
  id: "3.4.5", level: 3, parent: E3_4,
  pcf_id: 10133,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerManagementMeasuresDecision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentBecamePrimary },
    { kind: "event", ref: CustomerMeasuresStoppedExplainingResults },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify metrics gauging aspects related to customer management", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: hole("not derived yet"),
};
