// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_1, E13_1_2 } from "./handles.ts";
import { E6_2_2, E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { E9_2_1, E9_2_3, E9_6_1, E9_6_2 } from "../../finance/pcf/handles.ts";
import { E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_4, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E4_2_4, E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { MembershipTestControl, ShippedElementModulesControl } from "../../metamodel/owed-controls.ts";
import { AmendmentDecision } from "../../metamodel/owed-decisions.ts";
import { ProcessFrameworkDocument } from "../../metamodel/owed-documents.ts";
import { ImprovementOpportunities, Need } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { ElementRetirementRequested, FrameworkImprovementFound, NeedReachedProposal } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../records/types/element-retirement.record.ts";
import { Process } from "../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16384, name: "Define and manage process frameworks"
// APQC PCF 8.0, element 16384, definition: "Determining and organizing the structural composition of business processes. Design, establish, and administer the framework. Identify any cross-functional processes that are mandatory for achieving business excellence."
export const e13_1_2: Element = {
  id: "13.1.2", level: 3, parent: E13_1,
  pcf_id: 16384,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProcessFrameworkDocument, type: "compiled", place: "inside" },
    { record: ElementRetirement, type: "stored", place: "inside" },
    { record: AmendmentDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Need, place: "inside" },
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: ImprovementOpportunities, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ShippedElementModulesControl, source: E13 },
    { ref: MembershipTestControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: NeedReachedProposal },
    { kind: "request", ref: ElementRetirementRequested },
    { kind: "event", ref: FrameworkImprovementFound },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_5_7,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_2_4,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 16385, name: "Establish and maintain process framework"
// APQC PCF 8.0, element 16385, definition: "Defining and managing the framework that outlines the required business processes of the organization, key elements, and how they should interact. Institute strategy infrastructure and product, operations, and enterprise management."
export const e13_1_2_1: Element = {
  id: "13.1.2.1", level: 4, parent: E13_1_2,
  pcf_id: 16385,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProcessFrameworkDocument, type: "compiled", place: "inside" },
    { record: ElementRetirement, type: "stored", place: "inside" },
    { record: AmendmentDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Need, place: "inside" },
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: ImprovementOpportunities, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ShippedElementModulesControl, source: E13_1_2 },
    { ref: MembershipTestControl, source: E13_1_2 },
    { ref: DecisionRights, source: E13_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16386, name: "Identify cross-functional processes"
// APQC PCF 8.0, element 16386, definition: "Recognizing the different functional areas working on the same project or goal."
export const e13_1_2_2: Element = {
  id: "13.1.2.2", level: 4, parent: E13_1_2,
  pcf_id: 16386,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
