// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5, E5_3 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_3_2, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E8_1_7, E8_2_5 } from "../../it/pcf/handles.ts";
import { E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { Relationship, ServiceRun, ServiceSystem } from "../../metamodel/owed-records.ts";
import { ServiceDeliveryAgent } from "../../metamodel/owed-roles.ts";
import { ServiceRunDue } from "../../metamodel/owed-triggers.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 21637, name: "Operate service delivery system"
// APQC PCF 8.0, element 21637, definition: "Executing day-to-day service delivery activities using the established service delivery system to meet service commitments, performance expectations, and customer needs."
export const e5_3_3: Element = {
  id: "5.3.3", level: 3, parent: E5_3,
  pcf_id: 21637,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceRun, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceSystem, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: ServiceLevel, source: E5 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: ServiceRunDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("meet service commitments", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E8_1_7,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
