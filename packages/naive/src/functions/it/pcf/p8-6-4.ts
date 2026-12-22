// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_6, E8_6_4, E8_7_6_1, E8_7_6_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, PerformanceTemplate, PlanTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OperationsHealthComputation = owed("operations-health", "computation", "a computation with no module yet");
const DeploymentStandardsDecision = owed("deployment-standards", "decision", "a decision kind with no module yet", "deployment standards");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ApprovedChangeWindowOpened = owed("approved-change-window-opened", "trigger", "a schedule with no module yet", "an approved change's window opens");

// APQC PCF 8.0, element 20848, name: "Implement technology solutions"
// APQC PCF 8.0, element 20848, definition: "Deploy the identified solutions for information technology important for healthy business operations. Confirm status and operational availability of IT resources. Perform testing and distribution of change. Execute roll-back protocol if necessary."
// Ours, printed from the slots below, name: "Run the process for installing an approved IT change"
// Ours, printed from the slots below, definition: "Run the process for installing an approved IT change, so that installing an approved IT change comes out the same way each time, whoever does the work. What starts it is stated by the change request record. What it takes in is stated by the configuration item record, the fixed asset record and the product record. The steps are stated by the change request record. The rules it is held to are stated by the deployment standards decision and the decision rights record. What comes out is stated by the software release record and the connection record. Whether it goes right is seen from the software release record. Who answers for it is stated by the team plan record. It starts when an approved change's window opens. It reads the change request, configuration item, fixed asset and product records. It is held to the decision rights record. The IT agent performs it. It writes the software release and connection records."
export const e8_6_4: Element = {
  id: "8.6.4", level: 3, parent: E8_6,
  pcf_id: 20848,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.67), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "installing an approved IT change" }, {
    start: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: FixedAsset }, { record: Product }], TEMPLATE_DRAFT),
    steps: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    rules: proposed([{ decision: DeploymentStandardsDecision }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: SoftwareRelease }, { record: Connection }], TEMPLATE_DRAFT),
    watched: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SoftwareRelease, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: ApprovedChangeWindowOpened }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20849, name: "Confirm hardware/software operational status"
// APQC PCF 8.0, element 20849, definition: "Confirm if hardware/software are operating as per the expectation."
// Ours, printed from the slots below, name: "Make the assessment of the working order of the hardware and software a release goes onto"
// Ours, printed from the slots below, definition: "Make the assessment of the working order of the hardware and software a release goes onto, so that whether the working order of the hardware and software a release goes onto is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record and the fixed asset record. It is held against the change request record. The evidence is stated by operations health, which activity 8.7.6.4 computes. What was found is stated by the software release record. Who judges is stated by the team plan record. What is done about it is stated by the software release record. It starts when an approved change's window opens. It reads the configuration item and fixed asset records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_1: Element = {
  id: "8.6.4.1", level: 4, parent: E8_6_4,
  pcf_id: 20849,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.62), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ConfigurationItem, words: "the working order of the hardware and software a release goes onto" }, {
    of: proposed([{ record: ConfigurationItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    against: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    found: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20850, name: "Confirm operational availability"
// APQC PCF 8.0, element 20850, definition: "Confirm if operational activities of IT services could be performed."
// Ours, printed from the slots below, name: "Make the assessment of the availability of the systems a release depends on"
// Ours, printed from the slots below, definition: "Make the assessment of the availability of the systems a release depends on, so that whether the availability of the systems a release depends on is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record and the connection record. It is held against the service record. The evidence is stated by operations health, which activity 8.7.6.1 computes. What was found is stated by the software release record. Who judges is stated by the team plan record. What is done about it is stated by the software release record. It starts when an approved change's window opens. It reads the configuration item and connection records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_2: Element = {
  id: "8.6.4.2", level: 4, parent: E8_6_4,
  pcf_id: 20850,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "the availability of the systems a release depends on" }, {
    of: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    against: proposed({ record: Service }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    found: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20851, name: "Execute internal IT implementation plan"
// APQC PCF 8.0, element 20851, definition: "Executing IT implementation plan to make the IT services and solutions available for internal use."
// Ours, printed from the slots below, name: "Carry out the plan for connecting the outside systems an IT change brings in"
// Ours, printed from the slots below, definition: "Carry out the plan for connecting the outside systems an IT change brings in, so that those who work on connecting the outside systems an IT change brings in reach one result by a date, and each knows their part. The result it is meant to reach is stated by the connection record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because no record says what connecting a system takes for granted. Whether it is on course is seen from the connection record. It is approved only by the decision rights record. It starts when an approved change's window opens. It reads the change request and connection records. It is held to the decision rights record. The founder performs it. It writes the connection record."
export const e8_6_4_3: Element = {
  id: "8.6.4.3", level: 4, parent: E8_6_4,
  pcf_id: 20851,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.42), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Connection, words: "connecting the outside systems an IT change brings in" }, {
    result: proposed({ record: Connection }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what connecting a system takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make the IT services and solutions available for internal use", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20852, name: "Confirm implementation completion"
// APQC PCF 8.0, element 20852, definition: "Confirming the completion of IT implementation."
// Ours, printed from the slots below, name: "Make the assessment of a newly connected outside system"
// Ours, printed from the slots below, definition: "Make the assessment of a newly connected outside system, so that whether a newly connected outside system is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record. It is held against the change request record. The evidence is stated by operations health, which activity 8.7.6.1 computes. What was found is stated by the connection record. Who judges is stated by the team plan record. What is done about it is stated by the connection record. It starts when an approved change's window opens. It reads the change request and connection records. It is held to the decision rights record. The IT agent performs it. It writes the connection record."
export const e8_6_4_4: Element = {
  id: "8.6.4.4", level: 4, parent: E8_6_4,
  pcf_id: 20852,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "a newly connected outside system" }, {
    of: proposed({ record: Connection }, TEMPLATE_DRAFT),
    against: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    found: proposed({ record: Connection }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20853, name: "Implement software change/release"
// APQC PCF 8.0, element 20853, definition: "Executing changes in software and services as per change/release schedule."
// Ours, printed from the slots below, name: "Make each change to the software the business runs"
// Ours, printed from the slots below, definition: "Make each change to the software the business runs, so that the software the business runs is altered on purpose, and what depended on the old way still works. What is altered is stated by the software release record. Why it is made is stated by the change request record. Whom and what it touches is stated by the software release record. What could go wrong is stated by the change request record. How it is undone is stated by the software release record. It is approved only by the decision rights record. That it took hold is shown by the software release record. It starts when an approved change's window opens. It reads the change request and product records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_5: Element = {
  id: "8.6.4.5", level: 4, parent: E8_6_4,
  pcf_id: 20853,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: SoftwareRelease, words: "the software the business runs" }, {
    from_to: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    touches: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20854, name: "Perform post-installation testing"
// APQC PCF 8.0, element 20854, definition: "Perform testing after installation to confirm expected performance is met."
// Ours, printed from the slots below, name: "Make the assessment of software that has just been installed"
// Ours, printed from the slots below, definition: "Make the assessment of software that has just been installed, so that whether software that has just been installed is good enough is known from evidence, and something is done about it. What is looked at is stated by the software release record. It is held against the requirement record. The evidence is stated by the software release record. What was found is stated by the software release record. Who judges is stated by the team plan record. What is done about it is stated by the software release record. It starts when an approved change's window opens. It reads the software release and product records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_6: Element = {
  id: "8.6.4.6", level: 4, parent: E8_6_4,
  pcf_id: 20854,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SoftwareRelease, words: "software that has just been installed" }, {
    of: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    found: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("installation to confirm expected performance is met", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20855, name: "Distribute software components network-wide"
// APQC PCF 8.0, element 20855, definition: "Distributing and implementing the release of changed IT solutions. Administer, implement, and install the releases onto internal systems. Provide methods for installing releases on client users."
// Ours, printed from the slots below, name: "Run the process for spreading a release to every machine and system that needs it"
// Ours, printed from the slots below, definition: "Run the process for spreading a release to every machine and system that needs it, so that spreading a release to every machine and system that needs it comes out the same way each time, whoever does the work. What starts it is stated by the software release record. What it takes in is stated by the software release record. The steps are stated by the change request record. The rules it is held to are stated by the deployment standards decision. What comes out is stated by the software release record. Whether it goes right is seen from the software release record. Who answers for it is stated by the configuration item record. It starts when an approved change's window opens. It reads the software release and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_7: Element = {
  id: "8.6.4.7", level: 4, parent: E8_6_4,
  pcf_id: 20855,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "spreading a release to every machine and system that needs it" }, {
    start: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    uses: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    steps: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    rules: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20856, name: "Verify change/release implementation success"
// APQC PCF 8.0, element 20856, definition: "Confirming that the release has met expectations."
// Ours, printed from the slots below, name: "Judge the performance of a release now in use"
// Ours, printed from the slots below, definition: "Judge the performance of a release now in use, so that where a release now in use falls short is seen while there is still time to act. What was expected is stated by the change request record. What happened is stated by the software release record. How far apart the two are is the software release record. Why they differ is stated by the incident record. What is done about it is stated by the software release record. It starts when an approved change's window opens. It reads the software release and change request records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_8: Element = {
  id: "8.6.4.8", level: 4, parent: E8_6_4,
  pcf_id: 20856,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("judge", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SoftwareRelease, words: "a release now in use" }, {
    expected: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    happened: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    gap: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20857, name: "Execute roll-back plan"
// APQC PCF 8.0, element 20857, definition: "Execution of plan to return to the previous operating state if the change/release impedes operational expectations."
// Ours, printed from the slots below, name: "Run the process for undoing a release that went wrong"
// Ours, printed from the slots below, definition: "Run the process for undoing a release that went wrong, so that undoing a release that went wrong comes out the same way each time, whoever does the work. What starts it is stated by the software release record. What it takes in is stated by the configuration item record. The steps are stated by the change request record and the software release record. The rules it is held to are stated by the decision rights record. What comes out is stated by the software release record. Whether it goes right is seen from the software release record and operations health, which activity 8.7.6.1 computes. Who answers for it is stated by the team plan record. It starts when an approved change's window opens. It reads the software release and change request records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_9: Element = {
  id: "8.6.4.9", level: 4, parent: E8_6_4,
  pcf_id: 20857,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "undoing a release that went wrong" }, {
    start: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    steps: proposed([{ record: ChangeRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed([{ record: SoftwareRelease }, { computed: OperationsHealthComputation, from: E8_7_6_1 }], TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
