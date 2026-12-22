// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_2, E8_3_8 } from "./handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItResilienceStrategyDecision } from "../../metamodel/owed-decisions.ts";
import { ItServiceLevel } from "../../metamodel/owed-records.ts";
import { RiskEntryRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { CriticalServiceAdded, ItRiskToleranceDecided } from "../../metamodel/owed-triggers.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20716, name: "Develop IT resilience strategy"
// APQC PCF 8.0, element 20716, definition: "Developing resilience strategies across IT and cybersecurity functions to proactively avoid risks and disruptions. Identify critical risks, prioritize them based on business needs, and establish mitigation approaches to ensure the organization’s ability to adapt and recover from cyber and IT-related threats."
export const e8_3_2: Element = {
  id: "8.3.2", level: 3, parent: E8_3,
  pcf_id: 20716,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ItResilienceStrategyDecision, type: "stored", place: "inside" },
    { record: RiskEntryRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ItRiskToleranceDecided },
    { kind: "event", ref: CriticalServiceAdded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the organization ’s ability to adapt", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20717, name: "Determine IT delivery resiliency"
// APQC PCF 8.0, element 20717, definition: "Determining resilience strategies to ensure that IT effectively manages it's delivery process to mitigate risk."
export const e8_3_2_1: Element = {
  id: "8.3.2.1", level: 4, parent: E8_3_2,
  pcf_id: 20717,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItResilienceStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that IT effectively manages it 's delivery process to mitigate risk", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20718, name: "Determine critical IT risks"
// APQC PCF 8.0, element 20718, definition: "Determining risks that could disrupt objectives of IT including physical, security, data, network, and cybersecurity."
export const e8_3_2_2: Element = {
  id: "8.3.2.2", level: 4, parent: E8_3_2,
  pcf_id: 20718,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItResilienceStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20719, name: "Prioritize IT risks"
// APQC PCF 8.0, element 20719, definition: "Prioritize potential IT risks based on business need to ensure overall IT stability."
export const e8_3_2_3: Element = {
  id: "8.3.2.3", level: 4, parent: E8_3_2,
  pcf_id: 20719,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prioritize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItResilienceStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("business need to ensure overall IT stability", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20720, name: "Establish mitigation approaches for IT risks"
// APQC PCF 8.0, element 20720, definition: "Establishing activities to improve opportunities and lessen threats for IT."
export const e8_3_2_4: Element = {
  id: "8.3.2.4", level: 4, parent: E8_3_2,
  pcf_id: 20720,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskEntryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ItResilienceStrategyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve opportunities and lessen threats for IT", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
