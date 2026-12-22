// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_3, E5_3_3, E5_4_2, E5_4_3 } from "./handles.ts";
import { E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { E6_2_1, E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E7_5_2 } from "../../human-capital/pcf/handles.ts";
import { E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_4_5 } from "../../supply-chain/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { GoLiveDecision } from "../../metamodel/owed-decisions.ts";
import { ServiceSystem } from "../../metamodel/owed-records.ts";
import { ServiceDeliveryAgent } from "../../metamodel/owed-roles.ts";
import { FirstDeliverableOnNewOfferDue, ServiceSystemPlanCompleted } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 21636, name: "Perform service delivery system startup"
// APQC PCF 8.0, element 21636, definition: "Establishing and activating the service delivery system, including preparing resources, processes, and controls required to begin delivering services."
export const e5_3_2: Element = {
  id: "5.3.2", level: 3, parent: E5_3,
  pcf_id: 21636,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ServiceSystem, type: "stored", place: "inside" },
    { record: GoLiveDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceSystem, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceSystemPlanCompleted },
    { kind: "schedule", ref: FirstDeliverableOnNewOfferDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to begin delivering services", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E6_2_2,"kind":"mechanism"},{"to":E4_4_5,"kind":"mechanism"},{"to":E5_4_3,"kind":"mechanism"},{"to":E13_6_6,"kind":"mechanism"},{"to":E3_5_7,"kind":"mechanism"},{"to":E6_2_1,"kind":"mechanism"},{"to":E7_5_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
