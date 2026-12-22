// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_3 } from "./handles.ts";
import { E8_7_6 } from "../../it/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { StrategicPlanDocument } from "../../metamodel/owed-documents.ts";
import { LongTermStrategy } from "../../metamodel/owed-records.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { ValuePropositionAccepted } from "../../metamodel/owed-triggers.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../records/types/exit.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 10039, name: "Set/Develop long-term enterprise strategy"
// APQC PCF 8.0, element 10039, definition: "Developing a strategy for the achievement of business goals over the distant future. Adopt one of the strategic options for realizing its mission over the long term. Enlist senior management executives, comprising strategy and/or business unit personnel."
export const e1_2_3: Element = {
  id: "1.2.3", level: 3, parent: E1_2,
  pcf_id: 10039,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: LongTermStrategy, type: "stored", place: "inside" },
    { record: Exit, type: "stored", place: "inside" },
    { record: StrategicPlanDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Ownership, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FounderAgreement, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ValuePropositionAccepted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E8_7_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16803, name: "Develop partner/alliance strategy"
// APQC PCF 8.0, element 16803, definition: "Defining direction and plan objectives for external relationships and partnering with other companies to deliver product/services. Focus on creating a vision and strategic objectives and culminate in creating measures for the strategic alliance or partnership."
export const e1_2_3_1: Element = {
  id: "1.2.3.1", level: 4, parent: E1_2_3,
  pcf_id: 16803,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14189, name: "Develop sustainability strategy"
// APQC PCF 8.0, element 14189, definition: "Formulating strategic options that create opportunities for the sustenance and prosperity of the business in the long run. Go beyond business longevity to consider alternate strategies that allow the organizations preservation of vitality over time. Earmark resources and target processes, the former of which are dedicated to the absorption of sustainable practices in the latter."
export const e1_2_3_2: Element = {
  id: "1.2.3.2", level: 4, parent: E1_2_3,
  pcf_id: 14189,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to consider alternate strategies that allow the organizations preservation of vitality over time", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16805, name: "Develop merger/demerger/acquisition/exit strategy"
// APQC PCF 8.0, element 16805, definition: "Defining a strategy for corporate development. Include providing a framework for evaluating merger and acquisition candidates; and planning for a value creation through merging/demerging with a company, acquiring a company, or exiting from an already merged/acquired company."
export const e1_2_3_3: Element = {
  id: "1.2.3.3", level: 4, parent: E1_2_3,
  pcf_id: 16805,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Exit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: FounderAgreement, source: E1_2_3 },
    { ref: DecisionRights, source: E1_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19952, name: "Develop innovation strategy"
// APQC PCF 8.0, element 19952, definition: "Developing a plan and vision to encourage advancements in technology or product/services. Create a roadmap for changing or innovating the business model to make business operations more competitive. Set up new R&D services for changing or bringing new value propositions, services, production processes, and invention of technology not previously used by competitors etc."
export const e1_2_3_4: Element = {
  id: "1.2.3.4", level: 4, parent: E1_2_3,
  pcf_id: 19952,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Mission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to encourage advancements in technology or product / services", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19950, name: "Develop global support strategy"
// APQC PCF 8.0, element 19950, definition: "Developing a plan to deploy support services and support functions throughout the organization globally. Arrange the organizations functional support areas to create efficiencies of scale in the delivery of support services, globally."
export const e1_2_3_5: Element = {
  id: "1.2.3.5", level: 4, parent: E1_2_3,
  pcf_id: 19950,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create efficiencies of scale in the delivery of support services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19951, name: "Develop shared services strategy"
// APQC PCF 8.0, element 19951, definition: "Charting a plan to leverage internal services and support functions throughout the organization. Delineate a framework of parameters and criteria to selectively filter service areas for inclusion among the organization’s common resources. Arrange the organizations functional areas to create efficiencies of scale in the delivery of internal services."
export const e1_2_3_6: Element = {
  id: "1.2.3.6", level: 4, parent: E1_2_3,
  pcf_id: 19951,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create efficiencies of scale in the delivery of internal services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14197, name: "Develop lean/continuous improvement strategy"
// APQC PCF 8.0, element 14197, definition: "Developing strategies for the optimization of processes and the improvement of functional areas in order to improve the bottom line. Create a road map of decision choices that would allow the organization to continuously enhance process efficiencies and advance performance standards."
export const e1_2_3_7: Element = {
  id: "1.2.3.7", level: 4, parent: E1_2_3,
  pcf_id: 14197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("improve the bottom line", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
