// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_2, E5_2_3, E5_3_3, E5_3_4, E5_4_1, E5_4_2, E5_4_3 } from "./handles.ts";
import { E6_2_1, E6_2_2, E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { E8_1_5, E8_1_6, E8_5_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_4_5 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DeliveryReadinessComputation, TrainingEffectivenessComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { DeliveryReadiness, SkillGap, TrainingEffectiveness } from "../../metamodel/owed-records.ts";
import { DeliveryTrainingRequest, TrainingMaterialsRequest } from "../../metamodel/owed-requests.ts";
import { ServiceDeliveryAgent } from "../../metamodel/owed-roles.ts";
import { AgentJoinedDelivery, PersonJoinedDelivery, ServiceOfferProcedureChanged, SkillGapNamedMissingSkill } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 12127, name: "Enable service delivery resources"
// APQC PCF 8.0, element 12127, definition: "Instituting training to enable resources to provide service delivery to the customer. Develop a training plan. Create materials that provide for operation and technical training. Schedule, perform, and evaluate training."
export const e5_2_3: Element = {
  id: "5.2.3", level: 3, parent: E5_2,
  pcf_id: 12127,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("enable", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: DeliveryReadiness, type: "computed", place: "inside", by: DeliveryReadinessComputation },
    { record: TrainingEffectiveness, type: "computed", place: "inside", by: TrainingEffectivenessComputation },
    { record: DeliveryTrainingRequest, type: "stored", place: "inside" },
    { record: TrainingMaterialsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: People, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceOfferProcedureChanged },
    { kind: "event", ref: PersonJoinedDelivery },
    { kind: "event", ref: AgentJoinedDelivery },
    { kind: "event", ref: SkillGapNamedMissingSkill },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("enable resources to provide service delivery to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E6_2_2,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E5_4_3,"kind":"mechanism"},{"to":E8_5_5,"kind":"mechanism"},{"to":E6_3_2,"kind":"mechanism"},{"to":E8_1_5,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E1_3_5,"kind":"mechanism"},{"to":E4_4_5,"kind":"mechanism"},{"to":E6_2_1,"kind":"mechanism"},{"to":E5_3_4,"kind":"mechanism"},{"to":E5_4_1,"kind":"mechanism"},{"to":E8_1_6,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 12128, name: "Develop service delivery training plan"
// APQC PCF 8.0, element 12128, definition: "Creating a detailed summary of all the actions relevant to teaching a person a particular skill or type of behavior. Determine who will deliver the training. Determine when and where the apprentice or trainee needs to go to receive the structured component of the training."
export const e5_2_3_1: Element = {
  id: "5.2.3.1", level: 4, parent: E5_2_3,
  pcf_id: 12128,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12129, name: "Develop training materials"
// APQC PCF 8.0, element 12129, definition: "Developing materials necessary to provide comprehensive training for the skills or behavior needed to deliver services. This can be any number for formats such as classroom or computer based training."
export const e5_2_3_2: Element = {
  id: "5.2.3.2", level: 4, parent: E5_2_3,
  pcf_id: 12129,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingMaterialsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceOffer, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide comprehensive training for the skills or behavior needed to deliver services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12131, name: "Manage training schedule"
// APQC PCF 8.0, element 12131, definition: "Providing training to the employee within a manageable timeframe to meet the needs of both the individual and the organization."
export const e5_2_3_3: Element = {
  id: "5.2.3.3", level: 4, parent: E5_2_3,
  pcf_id: 12131,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the needs of both the individual", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12132, name: "Deliver operations training"
// APQC PCF 8.0, element 12132, definition: "Educating service delivery personnel on all aspects of the operations process of the organization."
export const e5_2_3_4: Element = {
  id: "5.2.3.4", level: 4, parent: E5_2_3,
  pcf_id: 12132,
  verb: { generic: hole("not derived yet"), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: TrainingMaterialsRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12133, name: "Deliver technical training"
// APQC PCF 8.0, element 12133, definition: "Ensuring that all personnel are trained on all technical aspects of service delivery to include compliance with constraints on how advanced technologies including artificial intelligence (AI) are used."
export const e5_2_3_5: Element = {
  id: "5.2.3.5", level: 4, parent: E5_2_3,
  pcf_id: 12133,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: TrainingMaterialsRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20057, name: "Perform skill and capability testing"
// APQC PCF 8.0, element 20057, definition: "Verifying that training provided to the person was successful through the administration testing and the application of skills for practical use."
export const e5_2_3_6: Element = {
  id: "5.2.3.6", level: 4, parent: E5_2_3,
  pcf_id: 20057,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeliveryReadiness, type: "computed", place: "inside", by: DeliveryReadinessComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: People, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12135, name: "Evaluate training effectiveness"
// APQC PCF 8.0, element 12135, definition: "Eliciting feedback from various sources to evaluate the training provided. This can be achieved through testing and the practical application of skills. Additionally, manager or student feedback can be garnered to evaluate training effectiveness."
export const e5_2_3_7: Element = {
  id: "5.2.3.7", level: 4, parent: E5_2_3,
  pcf_id: 12135,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingEffectiveness, type: "computed", place: "inside", by: TrainingEffectivenessComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TrainingRecord, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to evaluate training effectiveness", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
