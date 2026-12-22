// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_5_5, E8_6, E8_6_2, E8_6_3, E8_6_4, E8_6_5, E8_7_6 } from "./handles.ts";
import { E13_4_3 } from "../../capabilities/pcf/handles.ts";
import { E5_3_2, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DeploymentScheduleDocument } from "../../metamodel/owed-documents.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { ChangePlanned } from "../../metamodel/owed-triggers.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Service } from "../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20840, name: "Manage change deployment control"
// APQC PCF 8.0, element 20840, definition: "Creating and deploying an architecture for securing the changes deployed in the organization. Create and develop protocols that ensure proper and efficient use of deployed IT services and solutions. Test, evaluate, and implement the policies and protocols."
export const e8_6_3: Element = {
  id: "8.6.3", level: 3, parent: E8_6,
  pcf_id: 20840,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: DeploymentScheduleDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangePlanned }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E8_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20841, name: "Asses IT change/release impact"
// APQC PCF 8.0, element 20841, definition: "Evaluating the impact of IT change/release on the business."
export const e8_6_3_1: Element = {
  id: "8.6.3.1", level: 4, parent: E8_6_3,
  pcf_id: 20841,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("asse", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20842, name: "Confirm change/release compliance"
// APQC PCF 8.0, element 20842, definition: "Ensure that change/release meets change guidelines set by the organization."
export const e8_6_3_2: Element = {
  id: "8.6.3.2", level: 4, parent: E8_6_3,
  pcf_id: 20842,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E8_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20843, name: "Assess IT change/release risk"
// APQC PCF 8.0, element 20843, definition: "Evaluating for any kind of risks or threats which could be caused due to IT change/release deployment."
export const e8_6_3_3: Element = {
  id: "8.6.3.3", level: 4, parent: E8_6_3,
  pcf_id: 20843,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20844, name: "Consolidate IT change"
// APQC PCF 8.0, element 20844, definition: "Integrate all forms of changes in IT in order to make more efficient use of resources and down time, and optimizing results."
export const e8_6_3_4: Element = {
  id: "8.6.3.4", level: 4, parent: E8_6_3,
  pcf_id: 20844,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("consolidate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("make more efficient use of resources", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20845, name: "Create and communicate deployment schedule"
// APQC PCF 8.0, element 20845, definition: "Defining and communicating the schedule for implementation to related stakeholders and functions."
export const e8_6_3_5: Element = {
  id: "8.6.3.5", level: 4, parent: E8_6_3,
  pcf_id: 20845,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DeploymentScheduleDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangeRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20846, name: "Approve change/release deployment"
// APQC PCF 8.0, element 20846, definition: "Permitting for the change/release deployment. Approve deployment based on the evaluation of business impact due to change/release."
export const e8_6_3_6: Element = {
  id: "8.6.3.6", level: 4, parent: E8_6_3,
  pcf_id: 20846,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangeRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20847, name: "Document IT change/release outcome"
// APQC PCF 8.0, element 20847, definition: "Recording outcomes related to the change/release deployment."
export const e8_6_3_7: Element = {
  id: "8.6.3.7", level: 4, parent: E8_6_3,
  pcf_id: 20847,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("document", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
