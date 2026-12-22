// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_6, E8_6_1, E8_6_4, E8_6_5 } from "./handles.ts";
import { E13_4_3 } from "../../capabilities/pcf/handles.ts";
import { E5_3_2, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DeploymentOutcomesComputation } from "../../metamodel/owed-computations.ts";
import { DeploymentStandardsDecision } from "../../metamodel/owed-decisions.ts";
import { DeploymentOutcomes } from "../../metamodel/owed-records.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { DeploymentOutcomesCrossedLine, FirstDeployment } from "../../metamodel/owed-triggers.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20825, name: "Develop and manage service/solution deployment strategy"
// APQC PCF 8.0, element 20825, definition: "Creating and implementing a strategy for the deployment of IT service/solution. Define all of the activities that make the IT function available for use. Establish the change policies for IT services and solutions. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."
export const e8_6_1: Element = {
  id: "8.6.1", level: 3, parent: E8_6,
  pcf_id: 20825,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: DeploymentStandardsDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: DeploymentOutcomes, type: "computed", place: "inside", by: DeploymentOutcomesComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FirstDeployment },
    { kind: "event", ref: DeploymentOutcomesCrossedLine },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E13_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20826, name: "Assess IT deployment business impact"
// APQC PCF 8.0, element 20826, definition: "Evaluate the impact of IT deployment (products/services) on the business. Compare pre and post development performance, behavior of resources, and cost to assess organizational benefit."
export const e8_6_1_1: Element = {
  id: "8.6.1.1", level: 4, parent: E8_6_1,
  pcf_id: 20826,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ChangeRequest, place: "inside" },
    { record: DeploymentOutcomes, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess organizational benefit", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20827, name: "Establish IT deployment policies"
// APQC PCF 8.0, element 20827, definition: "Defining deployment policies regarding IT services and solutions to allow employees to plan accordingly. Reduce the negative impact to the user community."
export const e8_6_1_2: Element = {
  id: "8.6.1.2", level: 4, parent: E8_6_1,
  pcf_id: 20827,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: DeploymentStandardsDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20828, name: "Define and create deployment procedure workflow"
// APQC PCF 8.0, element 20828, definition: "Outlining processes, methods, and equipment for deployment of IT solutions. Manage core operations servers like subversion server, production server, and development server, to make the IT services and solutions available for internal/client use."
export const e8_6_1_3: Element = {
  id: "8.6.1.3", level: 4, parent: E8_6_1,
  pcf_id: 20828,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make the IT services and solutions available for internal / client use", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20829, name: "Define IT change/release standards"
// APQC PCF 8.0, element 20829, definition: "Establishing guidelines for the changed/released IT services and solutions to meet business objectives with optimum utilization."
export const e8_6_1_4: Element = {
  id: "8.6.1.4", level: 4, parent: E8_6_1,
  pcf_id: 20829,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: DeploymentOutcomes, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet business objectives with optimum utilization", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20830, name: "Assign deployment approval responsibilities"
// APQC PCF 8.0, element 20830, definition: "Coordinating development approval responsibilities based on defined change standards."
export const e8_6_1_5: Element = {
  id: "8.6.1.5", level: 4, parent: E8_6_1,
  pcf_id: 20830,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: DeploymentStandardsDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_6_1 },
    { ref: Delegation, source: E8_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20831, name: "Analyze deployments outcomes"
// APQC PCF 8.0, element 20831, definition: "Evaluating the impact (pros and cons) of IT services deployment."
export const e8_6_1_6: Element = {
  id: "8.6.1.6", level: 4, parent: E8_6_1,
  pcf_id: 20831,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeploymentOutcomes, type: "computed", place: "inside", by: DeploymentOutcomesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SoftwareRelease, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
