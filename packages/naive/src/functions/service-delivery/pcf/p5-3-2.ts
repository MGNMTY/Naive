// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_3, E5_3_3, E5_4_2, E5_4_3 } from "./handles.ts";
import { E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { E6_2_1, E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E7_5_2 } from "../../human-capital/pcf/handles.ts";
import { E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_4_5 } from "../../supply-chain/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const GoLiveDecision = owed("go-live", "decision", "a decision kind with no module yet", "go live");
const ServiceSystem = owed("service-system", "record-type", "the function views name it; its schema is not built");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FirstDeliverableOnNewOfferDue = owed("first-deliverable-on-new-offer-due", "trigger", "a schedule with no module yet", "the first deliverable of a service engagement on a new offer is about to start");
const ServiceSystemPlanCompleted = owed("service-system-plan-completed", "trigger", "an event with no module yet", "a planned service system is complete");

// APQC PCF 8.0, element 21636, name: "Perform service delivery system startup"
// APQC PCF 8.0, element 21636, definition: "Establishing and activating the service delivery system, including preparing resources, processes, and controls required to begin delivering services."
// Ours, printed from the slots below, name: "Start the system for a newly planned service"
// Ours, printed from the slots below, definition: "Start the system for a newly planned service, so that those who rely on a newly planned service can count on it to work, and know what happens when it does not. What it does for its users is stated by the service offer record. What it is made of is stated by the service system record. What it is connected to is stated by the connection record. Who uses it is stated by nothing, because nobody uses the system until a person decides that it is live. How well it is working is seen from the service system record and the go live decision. What happens when it fails is stated by the service system record. Who answers for it is stated by the service system record. It starts when a planned service system is complete or the first deliverable of a service engagement on a new offer is about to start. It reads the service system, service offer and connection records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service system record. It records the go live decision."
export const e5_3_2: Element = {
  id: "5.3.2", level: 3, parent: E5_3,
  pcf_id: 21636,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("start", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: ServiceSystem, words: "a newly planned service" }, {
    does: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    parts: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ none: "nobody uses the system until a person decides that it is live" }, TEMPLATE_DRAFT),
    state: proposed([{ record: ServiceSystem }, { decision: GoLiveDecision }], TEMPLATE_DRAFT),
    failure: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to begin delivering services", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E6_2_2,"kind":"mechanism"},{"to":E4_4_5,"kind":"mechanism"},{"to":E5_4_3,"kind":"mechanism"},{"to":E13_6_6,"kind":"mechanism"},{"to":E3_5_7,"kind":"mechanism"},{"to":E6_2_1,"kind":"mechanism"},{"to":E7_5_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
