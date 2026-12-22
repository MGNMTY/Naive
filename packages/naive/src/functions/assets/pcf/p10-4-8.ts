// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_4, E10_4_9 } from "./handles.ts";
import { E13_7_3, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { E9_11_6 } from "../../finance/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CarrierAndTransportRulesForDangerousGoodsControl } from "../../metamodel/owed-controls.ts";
import { SignDeclarationDecision } from "../../metamodel/owed-decisions.ts";
import { ShipHazardousMaterialRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { HazardousItemToBeSent } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 12721, name: "Ship hazardous material"
// APQC PCF 8.0, element 12721, definition: "Planning, conducting, and tracking shipment of hazardous materials."
export const e10_4_8: Element = {
  id: "10.4.8", level: 3, parent: E10_4,
  pcf_id: 12721,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("ship", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ShipHazardousMaterialRequest, type: "stored", place: "inside" },
    { record: HazardousSubstance, type: "stored", place: "inside" },
    { record: SignDeclarationDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CarrierAndTransportRulesForDangerousGoodsControl, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: HazardousItemToBeSent }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_11_6,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_9_3,"kind":"input"},{"to":E11_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
