// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_3, E10_2_3_2, E10_2_3_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, ProjectTemplate, ResourceTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Permit } from "../../../records/types/permit.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalPlan = owed("capital-plan", "record-type", "the function views name it; its schema is not built");
const ConstructionPlan = owed("construction-plan", "record-type", "the function views name it; its schema is not built");
const ObtainResourcesRequest = owed("obtain-resources", "request", "a request kind with no module yet", "obtain resources");
const RetireReplacedAssetRequest = owed("retire-replaced-asset", "request", "a request kind with no module yet", "retire replaced asset");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BuildApprovedAndPermitsIssued = owed("build-approved-and-permits-issued", "trigger", "an event with no module yet", "the build is approved and its permits are issued");

// APQC PCF 8.0, element 19229, name: "Schedule and perform construction work"
// APQC PCF 8.0, element 19229, definition: "Arranging a timetable for which to perform construction work. Schedule resources to contract assets for new or replacement assets. Reschedule or redesign assets if needed."
// Ours, printed from the slots below, name: "Carry out the project for an approved build"
// Ours, printed from the slots below, definition: "Carry out the project for an approved build, so that an approved build is finished once, on time, for what was agreed. What it makes is stated by the construction plan record. What is in it and out of it is stated by the construction plan record. When it starts and ends is stated by the construction plan record. The money and hours it may use are stated by the capital plan record and the work order record. Who works on it is stated by the construction plan record and the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the build is approved and its permits are issued. It reads the construction plan, permit, supplier, purchase order and fixed asset records. It is held to the permit and decision rights records. The assets agent performs it. It writes the work order and construction plan records. It raises a request to obtain resources and a request to retire replaced asset."
export const e10_2_3: Element = {
  id: "10.2.3", level: 3, parent: E10_2,
  pcf_id: 19229,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "an approved build" }, {
    result: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    scope: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    cost: proposed([{ record: CapitalPlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    people: proposed([{ record: ConstructionPlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: ConstructionPlan, type: "stored", place: "inside" },
    { record: ObtainResourcesRequest, type: "stored", place: "inside" },
    { record: RetireReplacedAssetRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Permit, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: BuildApprovedAndPermitsIssued }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19230, name: "Schedule construction work"
// APQC PCF 8.0, element 19230, definition: "Defining a timetable for which to execute the construction of the asset."
// Ours, printed from the slots below, name: "Set the schedule for the work of a build"
// Ours, printed from the slots below, definition: "Set the schedule for the work of a build, so that everyone and everything the work of a build needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the construction plan record. When each item starts and ends is stated by the construction plan record. Who and what each item needs is stated by the construction plan record. What must come before what is stated by the construction plan record and the permit record. What gives way when two collide is stated by nothing, because no record says which job gives way when two need the same day. An item is moved only by the decision rights record. It starts when the build is approved and its permits are issued. It reads the construction plan and permit records. It is held to the permit record. The assets agent performs it. It writes the construction plan record."
export const e10_2_3_1: Element = {
  id: "10.2.3.1", level: 4, parent: E10_2_3,
  pcf_id: 19230,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ConstructionPlan, words: "the work of a build" }, {
    items: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    times: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    order: proposed([{ record: ConstructionPlan }, { record: Permit }], TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which job gives way when two need the same day" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConstructionPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19231, name: "Obtain resources"
// APQC PCF 8.0, element 19231, definition: "Gathering resources needed to complete all construction work. Verify that all resources have the proper training and skills to perform the work."
// Ours, printed from the slots below, name: "Obtain the resources for a build that has its dates"
// Ours, printed from the slots below, definition: "Obtain the resources for a build that has its dates, so that the work of a build that has its dates is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the construction plan record. What is there is stated by the purchase order record. When it is needed is stated by the construction plan record. Where it comes from is stated by the supplier record and a request to obtain resources that activity 10.2.3.2 raises. What it costs is stated by the purchase order record. What happens when there is not enough is stated by nothing, because no record says what gives way when an order comes late. It starts when the construction plan record is written. It reads the construction plan, supplier and purchase order records. It is held to the decision rights record. The assets agent performs it. It raises a request to obtain resources."
export const e10_2_3_2: Element = {
  id: "10.2.3.2", level: 4, parent: E10_2_3,
  pcf_id: 19231,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: PurchaseOrder, words: "a build that has its dates" }, {
    what: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    have: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    when: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    from: proposed([{ record: Supplier }, { request: ObtainResourcesRequest, raised_by: E10_2_3_2 }], TEMPLATE_DRAFT),
    cost: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when an order comes late" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ObtainResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19232, name: "Construct new assets"
// APQC PCF 8.0, element 19232, definition: "Building new assets necessary for the organization. Be aware of any construction codes and permits that need to be addressed."
// Ours, printed from the slots below, name: "Carry out the project for a building, room or machine the business does not have yet"
// Ours, printed from the slots below, definition: "Carry out the project for a building, room or machine the business does not have yet, so that a building, room or machine the business does not have yet is finished once, on time, for what was agreed. What it makes is stated by the construction plan record. What is in it and out of it is stated by the construction plan record. When it starts and ends is stated by the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the construction plan record is written. It reads the construction plan, permit and purchase order records. It is held to the permit record. The assets agent performs it. It writes the work order record."
export const e10_2_3_3: Element = {
  id: "10.2.3.3", level: 4, parent: E10_2_3,
  pcf_id: 19232,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "a building, room or machine the business does not have yet" }, {
    result: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    scope: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19233, name: "Augment existing assets"
// APQC PCF 8.0, element 19233, definition: "Modifying existing assets to align with the changing needs of the organization. Be aware of any construction codes and permits that need to be addressed."
// Ours, printed from the slots below, name: "Build each change to a building, room or machine already in use"
// Ours, printed from the slots below, definition: "Build each change to a building, room or machine already in use, so that a building, room or machine already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by the work order record. Why it is made is stated by the construction plan record. Whom and what it touches is stated by the fixed asset record. What could go wrong is stated by the risk record. How it is undone is stated by nothing, because no record says how finished building work would be undone. It is approved only by the decision rights record. That it took hold is shown by the work order record. It starts when the construction plan record is written. It reads the construction plan, permit and fixed asset records. It is held to the permit record. The assets agent performs it. It writes the work order record."
export const e10_2_3_4: Element = {
  id: "10.2.3.4", level: 4, parent: E10_2_3,
  pcf_id: 19233,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: FixedAsset, words: "a building, room or machine already in use" }, {
    from_to: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    reason: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    touches: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how finished building work would be undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to align with the changing needs of the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19234, name: "Renew/Replace assets"
// APQC PCF 8.0, element 19234, definition: "Determining the need to replace existing assets. Be aware of any construction codes and permits that need to be addressed."
// Ours, printed from the slots below, name: "Carry out the project for putting a new item in place of a worn-out one"
// Ours, printed from the slots below, definition: "Carry out the project for putting a new item in place of a worn-out one, so that putting a new item in place of a worn-out one is finished once, on time, for what was agreed. What it makes is stated by the construction plan record. What is in it and out of it is stated by the work order record and a request to retire replaced asset that activity 10.2.3.5 raises. When it starts and ends is stated by the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the construction plan record is written. It reads the construction plan, permit and fixed asset records. It is held to the permit and decision rights records. The assets agent performs it. It writes the work order record. It raises a request to retire replaced asset."
export const e10_2_3_5: Element = {
  id: "10.2.3.5", level: 4, parent: E10_2_3,
  pcf_id: 19234,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "putting a new item in place of a worn-out one" }, {
    result: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    scope: proposed([{ record: WorkOrder }, { request: RetireReplacedAssetRequest, raised_by: E10_2_3_5 }], TEMPLATE_DRAFT),
    dates: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RetireReplacedAssetRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Permit, source: E10_2_3 },
    { ref: DecisionRights, source: E10_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
