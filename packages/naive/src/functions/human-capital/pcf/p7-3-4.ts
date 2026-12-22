// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7_3, E7_3_4, E7_3_4_6 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DevelopmentNeedsComputation, LearningEvaluationComputation } from "../../metamodel/owed-computations.ts";
import { DevelopmentNeeds, LearningEvaluation } from "../../metamodel/owed-records.ts";
import { Founder, HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { CertificateNearExpiry, TrainingPlanAdopted } from "../../metamodel/owed-triggers.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 10473, name: "Develop and train employees"
// APQC PCF 8.0, element 10473, definition: "Establish organizational development needs for employees. Creating a link between employee and organizational development needs."
export const e7_3_4: Element = {
  id: "7.3.4", level: 3, parent: E7_3,
  pcf_id: 10473,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: DevelopmentNeeds, type: "computed", place: "inside", by: DevelopmentNeedsComputation },
    { record: LearningEvaluation, type: "computed", place: "inside", by: LearningEvaluationComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TrainingPlanAdopted },
    { kind: "schedule", ref: CertificateNearExpiry },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21706, name: "Align organizational development needs to employees"
// APQC PCF 8.0, element 21706, definition: "Identifying the skills, competencies, and knowledge required by the organization to achieve its strategic goals and ensuring employees' growth directly contributes to achieving those goals."
export const e7_3_4_1: Element = {
  id: "7.3.4.1", level: 4, parent: E7_3_4,
  pcf_id: 21706,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("need", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DevelopmentNeeds, type: "computed", place: "inside", by: DevelopmentNeedsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16940, name: "Define employee competencies and skills"
// APQC PCF 8.0, element 16940, definition: "Defining the skills, knowledge, abilities, and attributes needed to achieve the desired core capabilities and competencies of the organization."
export const e7_3_4_2: Element = {
  id: "7.3.4.2", level: 4, parent: E7_3_4,
  pcf_id: 16940,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve the desired core capabilities", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10491, name: "Align learning programs with competencies and skills"
// APQC PCF 8.0, element 10491, definition: "Aligning the learning programs with the core capabilities and competencies of the organization. Contextualize the training programs so that employees can expand their knowledge base and add new skills in line with the core competencies of the organization."
export const e7_3_4_3: Element = {
  id: "7.3.4.3", level: 4, parent: E7_3_4,
  pcf_id: 10491,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10492, name: "Establish training needs by analysis of required and available skills"
// APQC PCF 8.0, element 10492, definition: "Determining the training necessitated by business processes, using an examination of skill sets that are needed by the organization and those already possessed. Examine the various skills required by individual employees. Design training in light of the availability of resources to provide specific segments of training."
export const e7_3_4_4: Element = {
  id: "7.3.4.4", level: 4, parent: E7_3_4,
  pcf_id: 10492,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.58), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DevelopmentNeeds, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10493, name: "Develop, conduct, and manage employee and/or management training programs"
// APQC PCF 8.0, element 10493, definition: "Creating, implementing, and managing the programs for training employees. Create and design sessions on the basis of the needs and the availability of the skills. Conduct the sessions in person or virtually. Manage all aspects related to the training programs. Consider including literacy training, interpersonal skills training, technical training, problem-solving training, diversity or sensitivity training, etc."
export const e7_3_4_5: Element = {
  id: "7.3.4.5", level: 4, parent: E7_3_4,
  pcf_id: 10493,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20125, name: "Manage examinations and certifications"
// APQC PCF 8.0, element 20125, definition: "Managing identified training programs for employees. Engage with industries to provide certifications, administer certification test, and maintain active certification."
export const e7_3_4_6: Element = {
  id: "7.3.4.6", level: 4, parent: E7_3_4,
  pcf_id: 20125,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("examinate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20126, name: "Liaise with external certification authorities"
// APQC PCF 8.0, element 20126, definition: "Coordinating with third party certification authorities to provide training and certifications for necessary skills."
export const e7_3_4_6_1: Element = {
  id: "7.3.4.6.1", level: 5, parent: E7_3_4_6,
  pcf_id: 20126,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("liaise", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide training and certifications for necessary skills", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20127, name: "Administer certification tests"
// APQC PCF 8.0, element 20127, definition: "Providing tests to the workforce that will satisfy completion of certifications."
export const e7_3_4_6_2: Element = {
  id: "7.3.4.6.2", level: 5, parent: E7_3_4_6,
  pcf_id: 20127,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("administer", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20128, name: "Appraise experience qualifications"
// APQC PCF 8.0, element 20128, definition: "Ascertaining the experience level needed to qualify for a specific job or certification within the organization. Some certificates require practical experience as well as training programs."
export const e7_3_4_6_3: Element = {
  id: "7.3.4.6.3", level: 5, parent: E7_3_4_6,
  pcf_id: 20128,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("appraise", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20129, name: "Administer certificate issue and maintenance"
// APQC PCF 8.0, element 20129, definition: "Administering certificates to all candidates that have successfully met experience qualifications, and passed all tests necessary to obtain the certificate."
export const e7_3_4_6_4: Element = {
  id: "7.3.4.6.4", level: 5, parent: E7_3_4_6,
  pcf_id: 20129,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("administer", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21436, name: "Monitor and evaluate learning programs"
// APQC PCF 8.0, element 21436, definition: "Oversight of the organization's learning programs. This process also includes the effectiveness of these programs."
export const e7_3_4_7: Element = {
  id: "7.3.4.7", level: 4, parent: E7_3_4,
  pcf_id: 21436,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LearningEvaluation, type: "computed", place: "inside", by: LearningEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
