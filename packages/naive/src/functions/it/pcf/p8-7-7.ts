// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_6_5, E8_7, E8_7_6, E8_7_6_4, E8_7_7, E8_7_7_5, E8_7_8 } from "./handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, AssetTemplate, ChangeTemplate, InformationTemplate, ProcessTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LicenseUsageComputation = owed("license-usage", "computation", "a computation with no module yet");
const OperationsHealthComputation = owed("operations-health", "computation", "a computation with no module yet");
const LicenseUsage = owed("license-usage", "record-type", "a derived record type with no module yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ConnectionAdded = owed("connection-added", "trigger", "an event with no module yet", "a connection is added");
const DeviceBought = owed("device-bought", "trigger", "an event with no module yet", "a device is bought");
const ReleaseDeployed = owed("release-deployed", "trigger", "an event with no module yet", "a release is deployed");

// APQC PCF 8.0, element 20914, name: "Manage infrastructure resource administration"
// APQC PCF 8.0, element 20914, definition: "Managing the resources required for administration of IT infrastructure. Manage the IT inventory and assets. Take care of the organization's IT resource capacity."
// Ours, printed from the slots below, name: "Manage the assets for running IT"
// Ours, printed from the slots below, definition: "Manage the assets for running IT, so that the business gets the use of what it owns for running IT, for longer than it cost to have. What it is, and where, is stated by the configuration item record. What it is used for is stated by the configuration item record. What it cost, and what it is worth now, is stated by the fixed asset record. Its fitness is stated by operations health, which activity 8.7.6.4 computes. It is kept fit by the maintenance plan record. Who answers for it is stated by the configuration item record. When and how it is let go is stated by the fixed asset record. It starts when a release is deployed, a device is bought or a connection is added. It reads the fixed asset, spend register, obligation, software release and connection records. The IT agent performs it. It writes the configuration item record. It computes license usage."
export const e8_7_7: Element = {
  id: "8.7.7", level: 3, parent: E8_7,
  pcf_id: 20914,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssetTemplate, { of: ConfigurationItem, words: "running IT" }, {
    what: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    use: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    condition: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    keeper: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    end: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: LicenseUsage, type: "computed", place: "inside", by: LicenseUsageComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReleaseDeployed },
    { kind: "event", ref: DeviceBought },
    { kind: "event", ref: ConnectionAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E13_6_4,"kind":"mechanism"},{"to":E5_3_4,"kind":"mechanism"},{"to":E8_6_5,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20915, name: "Manage infrastructure configuration"
// APQC PCF 8.0, element 20915, definition: "Identifying and tracking individual configuration items, documenting functional capabilities and interdependencies of IT infrastructure. Determining the gaps and needs in order to enhance existing infrastructure configuration."
// Ours, printed from the slots below, name: "Keep up the information about how the parts of the IT infrastructure fit together"
// Ours, printed from the slots below, definition: "Keep up the information about how the parts of the IT infrastructure fit together, so that anyone who may see it can rely on what is on record about how the parts of the IT infrastructure fit together. What it says is stated by the configuration item record. Where it comes from is stated by the software release record and the connection record. What it is used for is stated by the change request record. That it is right is shown by nothing, because no check compares the register with what is really running. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item, software release and connection records. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_1: Element = {
  id: "8.7.7.1", level: 4, parent: E8_7_7,
  pcf_id: 20915,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.36), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ConfigurationItem, words: "how the parts of the IT infrastructure fit together" }, {
    holds: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    source: proposed([{ record: SoftwareRelease }, { record: Connection }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no check compares the register with what is really running" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enhance existing infrastructure configuration", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20916, name: "Perform infrastructure component maintenance"
// APQC PCF 8.0, element 20916, definition: "Evaluating and maintaining all aspects of infrastructure component maintenance. Ensure that all components of an IT infrastructure are functioning properly as per the expectation. Maintenance includes all preventative, routine, and corrective measures."
// Ours, printed from the slots below, name: "Run the process for keeping each part of the IT infrastructure in working order"
// Ours, printed from the slots below, definition: "Run the process for keeping each part of the IT infrastructure in working order, so that keeping each part of the IT infrastructure in working order comes out the same way each time, whoever does the work. What starts it is stated by the maintenance plan record. What it takes in is stated by the configuration item record. The steps are stated by nothing, because no record lists the steps of looking after a part. The rules it is held to are stated by the maintenance plan record. What comes out is stated by the configuration item record. Whether it goes right is seen from operations health, which activity 8.7.6.4 computes. Who answers for it is stated by the configuration item record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item record. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_2: Element = {
  id: "8.7.7.2", level: 4, parent: E8_7_7,
  pcf_id: 20916,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ConfigurationItem, words: "keeping each part of the IT infrastructure in working order" }, {
    start: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    steps: proposed({ none: "no record lists the steps of looking after a part" }, TEMPLATE_DRAFT),
    rules: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    result: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    watched: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20917, name: "Install/configure/upgrade infrastructure components"
// APQC PCF 8.0, element 20917, definition: "Installing/configuring/upgrading all the components required for operational activities within IT infrastructure. Ensure that all components of an IT infrastructure are functioning properly and updated to latest version/technology."
// Ours, printed from the slots below, name: "Carry out each change to one part of the IT infrastructure"
// Ours, printed from the slots below, definition: "Carry out each change to one part of the IT infrastructure, so that one part of the IT infrastructure is altered on purpose, and what depended on the old way still works. What is altered is stated by the configuration item record. Why it is made is stated by the change request record. Whom and what it touches is stated by the configuration item record. What could go wrong is stated by the change request record. How it is undone is stated by the software release record and the change request record. It is approved only by the delegation record. That it took hold is shown by the configuration item record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item and software release records. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_3: Element = {
  id: "8.7.7.3", level: 4, parent: E8_7_7,
  pcf_id: 20917,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ConfigurationItem, words: "one part of the IT infrastructure" }, {
    from_to: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    touches: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed([{ record: SoftwareRelease }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    done: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20918, name: "Maintain IT asset records"
// APQC PCF 8.0, element 20918, definition: "Maintaining the complete list of IT items or resources available with the organization with the details on date of purchase, licenses, deployment and SLAs."
// Ours, printed from the slots below, name: "Keep up the information about the IT equipment and software the business owns"
// Ours, printed from the slots below, definition: "Keep up the information about the IT equipment and software the business owns, so that anyone who may see it can rely on what is on record about the IT equipment and software the business owns. What it says is stated by the configuration item record and the fixed asset record. Where it comes from is stated by the fixed asset record and the spend register record. What it is used for is stated by the budget record and the change request record. That it is right is shown by nothing, because no check compares the register with the equipment itself. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item and fixed asset records. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_4: Element = {
  id: "8.7.7.4", level: 4, parent: E8_7_7,
  pcf_id: 20918,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: FixedAsset, words: "the IT equipment and software the business owns" }, {
    holds: proposed([{ record: ConfigurationItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    source: proposed([{ record: FixedAsset }, { record: SpendRegister }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: Budget }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    correct: proposed({ none: "no check compares the register with the equipment itself" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20919, name: "Administer IT licenses/user agreements"
// APQC PCF 8.0, element 20919, definition: "Administering and overseeing the terms and policies associated with licensing the IT intellectual property. Create and manage the policies and terms governing the possible granting of a license to any external agent. Demarcate a clear framework that governs the licensing of any patents or copyrights held by the organization."
// Ours, printed from the slots below, name: "Keep up the agreement on using software and services the business has a licence for"
// Ours, printed from the slots below, definition: "Keep up the agreement on using software and services the business has a licence for, so that each side knows what it promised about using software and services the business has a licence for, and can hold the other to it. Who is bound is stated by the contract record. What each side must do is stated by the configuration item record, the contract record and the obligation record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record and the spend register record. Whether it is kept is seen from license usage, which activity 8.7.7.5 computes. What follows when it is not kept is stated by the obligation record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item, spend register and obligation records. The IT agent performs it. It writes the configuration item record. It computes license usage."
export const e8_7_7_5: Element = {
  id: "8.7.7.5", level: 4, parent: E8_7_7,
  pcf_id: 20919,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "using software and services the business has a licence for" }, {
    parties: proposed({ record: Contract }, TEMPLATE_DRAFT),
    promises: proposed([{ record: ConfigurationItem }, { record: Contract }, { record: Obligation }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed([{ record: Contract }, { record: SpendRegister }], TEMPLATE_DRAFT),
    kept: proposed({ computed: LicenseUsageComputation, from: E8_7_7_5 }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: LicenseUsage, type: "computed", place: "inside", by: LicenseUsageComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20920, name: "Provide IT infrastructure service and capabilities"
// APQC PCF 8.0, element 20920, definition: "Providing all the infrastructure services and capabilities required for operational activities within the IT function supporting overall business objectives."
// Ours, printed from the slots below, name: "Provide the system for running the business's applications and storing its data"
// Ours, printed from the slots below, definition: "Provide the system for running the business's applications and storing its data, so that those who rely on running the business's applications and storing its data can count on it to work, and know what happens when it does not. What it does for its users is stated by the service record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record and the configuration item record. Who uses it is stated by the service record. How well it is working is seen from operations health, which activity 8.7.6.4 computes. What happens when it fails is stated by the configuration item record and the continuity plan record. Who answers for it is stated by the configuration item record. It starts when a release is deployed, a device is bought or a connection is added. It reads the configuration item record. The IT agent performs it. It writes the configuration item record."
export const e8_7_7_6: Element = {
  id: "8.7.7.6", level: 4, parent: E8_7_7,
  pcf_id: 20920,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: ConfigurationItem, words: "running the business's applications and storing its data" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    users: proposed({ record: Service }, TEMPLATE_DRAFT),
    state: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    failure: proposed([{ record: ConfigurationItem }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConfigurationItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
