// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_3, E10_3_2_7, E10_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { IssueTemplate, ProcessTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MaintenancePerformanceComputation = owed("maintenance-performance", "computation", "a computation with no module yet");
const LicensedWorkOnlyByALicensedSupplierControl = owed("licensed-work-only-by-a-licensed-supplier", "control", "a rule the function views name, with no module yet", "rule that only a licensed supplier does licensed work");
const RepairSpendDecision = owed("repair-spend", "decision", "a decision kind with no module yet", "repair spend");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetFaultReported = owed("asset-fault-reported", "trigger", "an event with no module yet", "a fault is reported");
const WorkOrderScheduled = owed("work-order-scheduled", "trigger", "an event with no module yet", "a work order is scheduled");

// APQC PCF 8.0, element 19253, name: "Perform asset maintenance"
// APQC PCF 8.0, element 19253, definition: "Engaging in all aspects of asset maintenance. Ensure that all assets are functioning properly and to all specified codes and regulations where applicable. Maintenance includes all preventative, routine, and corrective activates."
// Ours, printed from the slots below, name: "Carry out the process for servicing and repairing an asset"
// Ours, printed from the slots below, definition: "Carry out the process for servicing and repairing an asset, so that servicing and repairing an asset comes out the same way each time, whoever does the work. What starts it is stated by the work order record. What it takes in is stated by the work order record and the fixed asset record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the decision rights record and the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from maintenance performance, which activity 10.3.2.7 computes. Who answers for it is stated by the maintenance plan record. It starts when a work order is scheduled or a fault is reported. It reads the work order, maintenance plan and fixed asset records. It is held to the decision rights record and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record. It records the repair spend decision."
export const e10_3_3: Element = {
  id: "10.3.3", level: 3, parent: E10_3,
  pcf_id: 19253,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: WorkOrder, words: "servicing and repairing an asset" }, {
    start: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: WorkOrder }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed([{ record: DecisionRights }, { record: MaintenancePlan }], TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: WorkOrderScheduled },
    { kind: "event", ref: AssetFaultReported },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10947, name: "Perform preventative asset maintenance"
// APQC PCF 8.0, element 10947, definition: "Performing prophylactic maintenance in an effort to avoid corrective or unplanned repairs."
// Ours, printed from the slots below, name: "Carry out the process for servicing an asset before it can fail"
// Ours, printed from the slots below, definition: "Carry out the process for servicing an asset before it can fail, so that servicing an asset before it can fail comes out the same way each time, whoever does the work. What starts it is stated by the work order record. What it takes in is stated by the work order record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from maintenance performance, which activity 10.3.2.7 computes. Who answers for it is stated by the maintenance plan record. It starts when a work order is scheduled or a fault is reported. It reads the work order and maintenance plan records. It is held to the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record."
export const e10_3_3_1: Element = {
  id: "10.3.3.1", level: 4, parent: E10_3_3,
  pcf_id: 10947,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: WorkOrder, words: "servicing an asset before it can fail" }, {
    start: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    uses: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ computed: MaintenancePerformanceComputation, from: E10_3_2_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19254, name: "Perform routine asset maintenance"
// APQC PCF 8.0, element 19254, definition: "Carrying out required maintenance to continue upkeep of equipment or assets."
// Ours, printed from the slots below, name: "Carry out the process for the regular upkeep of an asset"
// Ours, printed from the slots below, definition: "Carry out the process for the regular upkeep of an asset, so that the regular upkeep of an asset comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the work order record. The steps are stated by the maintenance plan record. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the work order record. Whether it goes right is seen from the work order record. Who answers for it is stated by the maintenance plan record. It starts when a work order is scheduled or a fault is reported. It reads the work order and maintenance plan records. It is held to the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record."
export const e10_3_3_2: Element = {
  id: "10.3.3.2", level: 4, parent: E10_3_3,
  pcf_id: 19254,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: WorkOrder, words: "the regular upkeep of an asset" }, {
    start: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    steps: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    watched: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to continue upkeep of equipment or assets", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19255, name: "Perform corrective asset maintenance and repairs"
// APQC PCF 8.0, element 19255, definition: "Repairing or correcting faults that occur with an asset. This could be a break or other repairable damage."
// Ours, printed from the slots below, name: "Repair each issue with an asset that has broken down"
// Ours, printed from the slots below, definition: "Repair each issue with an asset that has broken down, so that what has gone wrong with an asset that has broken down is put right, and does not come back. What went wrong is stated by the work order record. Whom it harms, and how badly, is stated by the work order record. Why it happened is stated by the work order record. What puts it right is stated by the work order record and the repair spend decision. Who answers for it is stated by the work order record. That it is over is shown by the work order record. It starts when a work order is scheduled or a fault is reported. It reads the work order and fixed asset records. It is held to the decision rights record and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record. It records the repair spend decision."
export const e10_3_3_3: Element = {
  id: "10.3.3.3", level: 4, parent: E10_3_3,
  pcf_id: 19255,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("repair", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: WorkOrder, words: "an asset that has broken down" }, {
    what: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    harmed: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    fix: proposed([{ record: WorkOrder }, { decision: RepairSpendDecision }], TEMPLATE_DRAFT),
    owner: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_3_3 },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19256, name: "Identify unplanned maintenance requirements"
// APQC PCF 8.0, element 19256, definition: "Realizing potential or current problems with assets that would require unplanned maintenance. Unplanned maintenance is a repair or change that needs to be made that is not preventative or routine."
// Ours, printed from the slots below, name: "Record each request for a repair that no plan foresaw"
// Ours, printed from the slots below, definition: "Record each request for a repair that no plan foresaw, so that whoever asks for a repair that no plan foresaw gets a fair answer in time. Who asks is stated by the work order record. What is asked is stated by the work order record. What entitles them to it is stated by the fixed asset record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the work order record. The answer, and why, is stated by the work order record. It starts when a fault is reported. It reads the work order and fixed asset records. It is held to the decision rights record and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record."
export const e10_3_3_4: Element = {
  id: "10.3.3.4", level: 4, parent: E10_3_3,
  pcf_id: 19256,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: WorkOrder, words: "a repair that no plan foresaw" }, {
    asker: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    asked: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    entitled: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    answer: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: AssetFaultReported }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19257, name: "Perform unplanned maintenance and repairs"
// APQC PCF 8.0, element 19257, definition: "Performing repairs that occur outside of normal routine or preventative maintenance."
// Ours, printed from the slots below, name: "Repair each issue with an asset that cannot wait for planned work"
// Ours, printed from the slots below, definition: "Repair each issue with an asset that cannot wait for planned work, so that what has gone wrong with an asset that cannot wait for planned work is put right, and does not come back. What went wrong is stated by the work order record. Whom it harms, and how badly, is stated by the work order record. Why it happened is stated by the work order record. What puts it right is stated by the work order record and the repair spend decision. Who answers for it is stated by the work order record. That it is over is shown by the work order record. It starts when a work order is scheduled or a fault is reported. It reads the work order and fixed asset records. It is held to the decision rights record and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record. It records the repair spend decision."
export const e10_3_3_5: Element = {
  id: "10.3.3.5", level: 4, parent: E10_3_3,
  pcf_id: 19257,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("repair", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: WorkOrder, words: "an asset that cannot wait for planned work" }, {
    what: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    harmed: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    fix: proposed([{ record: WorkOrder }, { decision: RepairSpendDecision }], TEMPLATE_DRAFT),
    owner: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_3_3 },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
