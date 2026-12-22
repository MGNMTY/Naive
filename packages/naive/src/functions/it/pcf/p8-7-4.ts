// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_7, E8_7_4, E8_7_6, E8_7_8 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { InfrastructureCapacityComputation } from "../../metamodel/owed-computations.ts";
import { InfrastructureCapacity } from "../../metamodel/owed-records.ts";
import { BudgetRequest, ChangeRequest } from "../../metamodel/owed-requests.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { BudgetCycleStarted, InfrastructureCapacityCrossedLine } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20888, name: "Develop and manage infrastructure resource planning"
// APQC PCF 8.0, element 20888, definition: "Developing and managing the resources required for administration of infrastructure. Manage the IT inventory and assets to meet organization's IT resource capacity."
export const e8_7_4: Element = {
  id: "8.7.4", level: 3, parent: E8_7,
  pcf_id: 20888,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: BudgetRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: InfrastructureCapacityCrossedLine },
    { kind: "schedule", ref: BudgetCycleStarted },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("meet organization 's IT resource capacity", DEFINITION_CUE, 0.98),
  arrows: proposed([{"to":E8_7_8,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20889, name: "Develop IT service delivery strategy"
// APQC PCF 8.0, element 20889, definition: "Creating a strategy for delivering IT services and solutions. Establish the sourcing strategy. Establish the delivery process procedures and tools. Examine and choose the most effective methodologies and tools."
export const e8_7_4_1: Element = {
  id: "8.7.4.1", level: 4, parent: E8_7_4,
  pcf_id: 20889,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20890, name: "Assess IT infrastructure business objectives"
// APQC PCF 8.0, element 20890, definition: "Assessing the goals and objectives of IT infrastructure and how it contributes to the overall business objectives."
export const e8_7_4_2: Element = {
  id: "8.7.4.2", level: 4, parent: E8_7_4,
  pcf_id: 20890,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20891, name: "Determine ongoing IT infrastructure capabilities"
// APQC PCF 8.0, element 20891, definition: "Determining existing IT infrastructure capabilities. Identify the gaps and needs in order to enhance the existing IT infrastructure to meet growth objectives."
export const e8_7_4_3: Element = {
  id: "8.7.4.3", level: 4, parent: E8_7_4,
  pcf_id: 20891,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("enhance the existing IT infrastructure to meet growth objectives", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20892, name: "Plan IT infrastructure change"
// APQC PCF 8.0, element 20892, definition: "Identify the gaps and needs of existing IT infrastructure. Plan and develop strategies to upgrade/replace existing IT infrastructure."
export const e8_7_4_4: Element = {
  id: "8.7.4.4", level: 4, parent: E8_7_4,
  pcf_id: 20892,
  verb: { generic: hole("not derived yet"), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InfrastructureCapacity, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20893, name: "Plan and budget IT license usage volumes"
// APQC PCF 8.0, element 20893, definition: "Creating a plan associated with usage volumes of IT licenses. Develop a framework to govern the licensing of an IT services along with identified usage volumes. Determine the amount of investment in IT license usage volumes and how would the license volumes be financed."
export const e8_7_4_5: Element = {
  id: "8.7.4.5", level: 4, parent: E8_7_4,
  pcf_id: 20893,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BudgetRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
