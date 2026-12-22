// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_2, E10_2_4, E10_2_4_1, E10_2_4_4 } from "./handles.ts";
import { E13_3_2, E13_3_3, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E9_3_3, E9_4_2 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AccessRight, AssessmentTemplate, ControlTemplate, InformationTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { Permit } from "../../../records/types/permit.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConstructionProgressComputation = owed("construction-progress", "computation", "a computation with no module yet");
const ConstructionPlan = owed("construction-plan", "record-type", "the function views name it; its schema is not built");
const ConstructionProgress = owed("construction-progress", "record-type", "a derived record type with no module yet");
const ReportHazardRequest = owed("report-hazard", "request", "a request kind with no module yet", "report hazard");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ConstructionInspectionDue = owed("construction-inspection-due", "trigger", "a schedule with no module yet", "an inspection falls due");
const ConstructionMilestoneReached = owed("construction-milestone-reached", "trigger", "an event with no module yet", "a construction milestone is reached");
const WorkOrderFinished = owed("work-order-finished", "trigger", "an event with no module yet", "a work order finishes");

// APQC PCF 8.0, element 19224, name: "Manage asset construction"
// APQC PCF 8.0, element 19224, definition: "Overseeing the performance and quality of work. Assure that records are maintained throughout the construction process. Adhere to all safety, security, and access regulations set forth by the organization and all government standards."
// Ours, printed from the slots below, name: "Run the controls on a build under way"
// Ours, printed from the slots below, definition: "Run the controls on a build under way, so that a mistake or a fraud in a build under way is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the construction plan record and the permit record. It is performed by the construction plan record. When it runs is stated by the construction plan record and the permit record. That it ran is shown by the work order record and the permit record. What follows when it fails is stated by the work order record and a report hazard request that activity 10.2.4.4 raises. It starts when a construction milestone is reached, an inspection falls due or a work order finishes. It reads the construction plan, permit, work order and risk records. It is held to the permit and decision rights records. The assets agent performs it. It writes the fixed asset, work order, permit and access grant records. It raises a report hazard request. It computes construction progress."
export const e10_2_4: Element = {
  id: "10.2.4", level: 3, parent: E10_2,
  pcf_id: 19224,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: WorkOrder, words: "a build under way" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed([{ record: ConstructionPlan }, { record: Permit }], TEMPLATE_DRAFT),
    by: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    when: proposed([{ record: ConstructionPlan }, { record: Permit }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: WorkOrder }, { record: Permit }], TEMPLATE_DRAFT),
    failed: proposed([{ record: WorkOrder }, { request: ReportHazardRequest, raised_by: E10_2_4_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: Permit, type: "stored", place: "inside" },
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: ConstructionProgress, type: "computed", place: "inside", by: ConstructionProgressComputation },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Permit, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Permit, source: E10 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ConstructionMilestoneReached },
    { kind: "schedule", ref: ConstructionInspectionDue },
    { kind: "event", ref: WorkOrderFinished },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E9_4_2,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19225, name: "Monitor work performance"
// APQC PCF 8.0, element 19225, definition: "Monitoring construction to ensure that all regulatory laws are being adhered to, that all work is being performed in a timely manner, and that quality assurance is met at all steps of the construction process."
// Ours, printed from the slots below, name: "Monitor the performance of the work on a build"
// Ours, printed from the slots below, definition: "Monitor the performance of the work on a build, so that where the work on a build falls short is seen while there is still time to act. What was expected is stated by the construction plan record. What happened is stated by the work order record and the permit record. How far apart the two are is construction progress, which activity 10.2.4.1 computes. Why they differ is stated by nothing, because a work order lists what was built wrong, and not why the work fell behind. What is done about it is stated by the construction plan record. It starts when a construction milestone is reached, an inspection falls due or a work order finishes. It reads the construction plan, work order and permit records. It is held to the permit record. The assets agent performs it. It writes the permit record. It computes construction progress."
export const e10_2_4_1: Element = {
  id: "10.2.4.1", level: 4, parent: E10_2_4,
  pcf_id: 19225,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: WorkOrder, words: "the work on a build" }, {
    expected: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    happened: proposed([{ record: WorkOrder }, { record: Permit }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ConstructionProgressComputation, from: E10_2_4_1 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "a work order lists what was built wrong, and not why the work fell behind" }, TEMPLATE_DRAFT),
    answer: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Permit, type: "stored", place: "inside" },
    { record: ConstructionProgress, type: "computed", place: "inside", by: ConstructionProgressComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Permit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Permit, source: E10_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19226, name: "Undertake construction quality control"
// APQC PCF 8.0, element 19226, definition: "Implementing a checks and balances system to verify that the construction was performed correctly. Rework when errors are found."
// Ours, printed from the slots below, name: "Carry out the assessment of building work that is said to be finished"
// Ours, printed from the slots below, definition: "Carry out the assessment of building work that is said to be finished, so that whether building work that is said to be finished is good enough is known from evidence, and something is done about it. What is looked at is stated by the work order record. It is held against the construction plan record. The evidence is stated by the work order record. What was found is stated by the work order record. Who judges is stated by the construction plan record. What is done about it is stated by the work order record. It starts when a construction milestone is reached, an inspection falls due or a work order finishes. It reads the construction plan and work order records. It is held to the permit and decision rights records. The assets agent performs it. It writes the work order record."
export const e10_2_4_2: Element = {
  id: "10.2.4.2", level: 4, parent: E10_2_4,
  pcf_id: 19226,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: WorkOrder, words: "building work that is said to be finished" }, {
    of: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    against: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    found: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19227, name: "Create work and asset records"
// APQC PCF 8.0, element 19227, definition: "Implementing records to include all construction work that has been performed. Include all new or modified construction, and any construction or regulatory issues that might have occurred."
// Ours, printed from the slots below, name: "Record the information about each newly built or altered asset"
// Ours, printed from the slots below, definition: "Record the information about each newly built or altered asset, so that anyone who may see it can rely on what is on record about each newly built or altered asset. What it says is stated by the fixed asset record. Where it comes from is stated by the construction plan record and the work order record. What it is used for is stated by the maintenance plan record. That it is right is shown by the work order record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long the entry is kept once the asset is gone. It starts when the work order record is written. It reads the construction plan and work order records. It is held to the permit and decision rights records. The assets agent performs it. It writes the fixed asset record."
export const e10_2_4_3: Element = {
  id: "10.2.4.3", level: 4, parent: E10_2_4,
  pcf_id: 19227,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: FixedAsset, words: "each newly built or altered asset" }, {
    holds: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    source: proposed([{ record: ConstructionPlan }, { record: WorkOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    correct: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the entry is kept once the asset is gone" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixedAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19228, name: "Manage safety, security, and access to sites"
// APQC PCF 8.0, element 19228, definition: "Ensuring that safety, security, and access is maintained. Provide a workplace that meets and exceeds all local, state, and federal guidelines. Provide security and access to the building site as set forth by safety and organizational guidelines."
// Ours, printed from the slots below, name: "Keep the controls on safety at a building site"
// Ours, printed from the slots below, definition: "Keep the controls on safety at a building site, so that a mistake or a fraud in safety at a building site is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the work order record. It is performed by nothing, because no record names who checks a site for hazards. When it runs is stated by nothing, because no record says how often a site is checked for hazards. That it ran is shown by nothing, because only a hazard that is found leaves anything on record. What follows when it fails is stated by a report hazard request that activity 10.2.4.4 raises. Its other object is the access rights to a building site, so that only those who need a building site can reach it, and only while they need it. Who holds it is stated by the access grant record. What they may do is stated by the access grant record. What they need it for is stated by the work order record. They prove who they are by the access grant record. It is granted only by the decision rights record. When it ends is stated by the access grant record. It starts when the work order record is written. It reads the work order and risk records. It is held to the permit and decision rights records. The assets agent performs it. It writes the access grant record. It raises a report hazard request."
export const e10_2_4_4: Element = {
  id: "10.2.4.4", level: 4, parent: E10_2_4,
  pcf_id: 19228,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Risk, words: "safety at a building site" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks a site for hazards" }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often a site is checked for hazards" }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "only a hazard that is found leaves anything on record" }, TEMPLATE_DRAFT),
    failed: proposed({ request: ReportHazardRequest, raised_by: E10_2_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AccessRight, { of: AccessGrant, words: "a building site" }, {
      who: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
      may: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
      because: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
      proved: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
      granted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      ends: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: ReportHazardRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21689, name: "Schedule and perform commissioning"
// APQC PCF 8.0, element 21689, definition: "Scheduling and performing commissioning activities to verify that constructed assets operate as intended, meet specified requirements, and are ready for handover, use, or operational acceptance."
// Ours, printed from the slots below, name: "Carry out the assessment of a finished asset before it is put to use"
// Ours, printed from the slots below, definition: "Carry out the assessment of a finished asset before it is put to use, so that whether a finished asset before it is put to use is good enough is known from evidence, and something is done about it. What is looked at is stated by the work order record. It is held against the construction plan record. The evidence is stated by the work order record. What was found is stated by the work order record. Who judges is stated by the construction plan record. What is done about it is stated by the work order record and the fixed asset record. It starts when a construction milestone is reached, an inspection falls due or a work order finishes. It reads the construction plan and work order records. It is held to the permit and decision rights records. The assets agent performs it. It writes the work order record."
export const e10_2_4_5: Element = {
  id: "10.2.4.5", level: 4, parent: E10_2_4,
  pcf_id: 21689,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: WorkOrder, words: "a finished asset before it is put to use" }, {
    of: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    against: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    found: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    by: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    next: proposed([{ record: WorkOrder }, { record: FixedAsset }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: WorkOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
