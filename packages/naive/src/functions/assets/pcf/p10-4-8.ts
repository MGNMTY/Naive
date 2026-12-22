// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_4, E10_4_8, E10_4_9 } from "./handles.ts";
import { E13_7_3, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { E9_11_6 } from "../../finance/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CarrierAndTransportRulesForDangerousGoodsControl = owed("carrier-and-transport-rules-for-dangerous-goods", "control", "a rule the function views name, with no module yet", "carrier and transport rules for dangerous goods");
const SignDeclarationDecision = owed("sign-declaration", "decision", "a decision kind with no module yet", "sign declaration");
const ShipHazardousMaterialRequest = owed("ship-hazardous-material", "request", "a request kind with no module yet", "ship hazardous material");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HazardousItemToBeSent = owed("hazardous-item-to-be-sent", "trigger", "an event with no module yet", "an item to be sent contains something a carrier treats as hazardous");

// APQC PCF 8.0, element 12721, name: "Ship hazardous material"
// APQC PCF 8.0, element 12721, definition: "Planning, conducting, and tracking shipment of hazardous materials."
// Ours, printed from the slots below, name: "Carry out the process for sending something hazardous by carrier"
// Ours, printed from the slots below, definition: "Carry out the process for sending something hazardous by carrier, so that sending something hazardous by carrier comes out the same way each time, whoever does the work. What starts it is stated by the fixed asset record and the hazardous substance record. What it takes in is stated by the hazardous substance record and the supplier record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the hazardous substance record and the sign declaration decision. What comes out is stated by a request to ship hazardous material that process 10.4.8 raises. Whether it goes right is seen from the shipment record. Who answers for it is stated by the decision rights record. It starts when an item to be sent contains something a carrier treats as hazardous. It reads the hazardous substance, fixed asset, supplier and risk records. It is held to the carrier and transport rules for dangerous goods and decision rights records. The assets agent performs it. It writes the hazardous substance record. It records the sign declaration decision. It raises a request to ship hazardous material."
export const e10_4_8: Element = {
  id: "10.4.8", level: 3, parent: E10_4,
  pcf_id: 12721,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: HazardousSubstance, words: "sending something hazardous by carrier" }, {
    start: proposed([{ record: FixedAsset }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    uses: proposed([{ record: HazardousSubstance }, { record: Supplier }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record writes the steps down" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: HazardousSubstance }, { decision: SignDeclarationDecision }], TEMPLATE_DRAFT),
    result: proposed({ request: ShipHazardousMaterialRequest, raised_by: E10_4_8 }, TEMPLATE_DRAFT),
    watched: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_11_6,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_9_3,"kind":"input"},{"to":E11_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
