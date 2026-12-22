// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_1, E13_1_1 } from "./handles.ts";
import { E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { E9_2_1, E9_2_3, E9_6_1, E9_6_2 } from "../../finance/pcf/handles.ts";
import { E3_5_4, E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ProcessGovernanceReviewComputation } from "../../metamodel/owed-computations.ts";
import { GovernanceApproachDecision } from "../../metamodel/owed-decisions.ts";
import { ProcessGovernanceReview } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { IntakeFinished, ProcessGovernanceReviewDue, ProcessWithoutOwner } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ElementRetirement } from "../../../records/types/element-retirement.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { Values } from "../../../records/types/values.record.ts";

// APQC PCF 8.0, element 16379, name: "Establish and maintain process management governance"
// APQC PCF 8.0, element 16379, definition: "Defining and managing the organization's approach to governing business process management. Establish and manage tools to support the governance process. Assign ownership for all business processes. Perform activities to administer the governing process."
export const e13_1_1: Element = {
  id: "13.1.1", level: 3, parent: E13_1,
  pcf_id: 16379,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Process, type: "stored", place: "inside" },
    { record: GovernanceApproachDecision, type: "stored", place: "inside" },
    { record: ProcessGovernanceReview, type: "computed", place: "inside", by: ProcessGovernanceReviewComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: Values, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ProcessWithoutOwner },
    { kind: "schedule", ref: ProcessGovernanceReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("support the governance process", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: proposed([{"to":E3_5_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16380, name: "Define and manage governance approach"
// APQC PCF 8.0, element 16380, definition: "Outlining and managing the methodology for administering business process management (BPM). Define the method for setting standards and priorities for BPM efforts. Identify BPM governance leaders. Define BPM project participants' roles."
export const e13_1_1_1: Element = {
  id: "13.1.1.1", level: 4, parent: E13_1_1,
  pcf_id: 16380,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: GovernanceApproachDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_1_1 },
    { ref: Delegation, source: E13_1_1 },
    { ref: Values, source: E13_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16381, name: "Establish and maintain process tools and templates"
// APQC PCF 8.0, element 16381, definition: "Instituting, organizing, and maintaining the upkeep of the techniques used for business process management (BPM). Create and maintain templates of BPM tools that can be readily implemented, including process engine, business analytics, content management, and collaboration tools."
export const e13_1_1_2: Element = {
  id: "13.1.1.2", level: 4, parent: E13_1_1,
  pcf_id: 16381,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16382, name: "Assign and support process ownership"
// APQC PCF 8.0, element 16382, definition: "Assigning resources (employees) ownership of tasks. These include the responsibility of identifying, analyzing, and improving business processes in order to meet the goals and objectives such as increasing profits and performance, reducing costs, and accelerating schedules."
export const e13_1_1_3: Element = {
  id: "13.1.1.3", level: 4, parent: E13_1_1,
  pcf_id: 16382,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_1_1 },
    { ref: Delegation, source: E13_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16383, name: "Perform process governance activities"
// APQC PCF 8.0, element 16383, definition: "Implementing and executing activities for governing business processes. Execute activities that encourage participation, accountability, transparency, responsiveness, equity and inclusiveness, etc. within the business processes."
export const e13_1_1_4: Element = {
  id: "13.1.1.4", level: 4, parent: E13_1_1,
  pcf_id: 16383,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProcessGovernanceReview, type: "computed", place: "inside", by: ProcessGovernanceReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
