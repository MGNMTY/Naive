// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_5_5, E8_6, E8_6_1_6, E8_6_2, E8_6_3, E8_6_4, E8_6_5, E8_7_6 } from "./handles.ts";
import { E13_4_3 } from "../../capabilities/pcf/handles.ts";
import { E5_3_2, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, DecisionTemplate, InformationTemplate, ObligationTemplate, PlanTemplate, RiskTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DeploymentOutcomesComputation = owed("deployment-outcomes", "computation", "a computation with no module yet");
const DeploymentStandardsDecision = owed("deployment-standards", "decision", "a decision kind with no module yet", "deployment standards");
const DeploymentScheduleDocument = owed("deployment-schedule", "document-kind", "a document kind with no module yet", "deployment schedule");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ChangePlanned = owed("change-planned", "trigger", "an event with no module yet", "a change is planned");

// APQC PCF 8.0, element 20840, name: "Manage change deployment control"
// APQC PCF 8.0, element 20840, definition: "Creating and deploying an architecture for securing the changes deployed in the organization. Create and develop protocols that ensure proper and efficient use of deployed IT services and solutions. Test, evaluate, and implement the policies and protocols."
// Ours, printed from the slots below, name: "Run the controls on releasing IT changes"
// Ours, printed from the slots below, definition: "Run the controls on releasing IT changes, so that a mistake or a fraud in releasing IT changes is stopped, or seen soon after. The risk it holds down is stated by the change request record. What it checks or limits is stated by the change request record, the publication policy record and the obligation record. It is performed by the delegation record. When it runs is stated by the change request record. That it ran is shown by the change request record. What follows when it fails is stated by the change request record. It starts when a change is planned. It reads the product, bug, obligation, configuration item, service and connection records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record. It compiles deployment schedule."
export const e8_6_3: Element = {
  id: "8.6.3", level: 3, parent: E8_6,
  pcf_id: 20840,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ChangeRequest, words: "releasing IT changes" }, {
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed([{ record: ChangeRequest }, { record: PublicationPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    when: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    failed: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E8_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20841, name: "Asses IT change/release impact"
// APQC PCF 8.0, element 20841, definition: "Evaluating the impact of IT change/release on the business."
// Ours, printed from the slots below, name: "Make the assessment of the effect one planned IT change will have on the services in use"
// Ours, printed from the slots below, definition: "Make the assessment of the effect one planned IT change will have on the services in use, so that whether the effect one planned IT change will have on the services in use is good enough is known from evidence, and something is done about it. What is looked at is stated by the change request record. It is held against the service record. The evidence is stated by the configuration item record, the connection record and the product record. What was found is stated by the change request record. Who judges is stated by the team plan record. What is done about it is stated by the change request record. It starts when a change is planned. It reads the change request, product, service, configuration item and connection records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record."
export const e8_6_3_1: Element = {
  id: "8.6.3.1", level: 4, parent: E8_6_3,
  pcf_id: 20841,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ChangeRequest, words: "the effect one planned IT change will have on the services in use" }, {
    of: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    against: proposed({ record: Service }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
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

// APQC PCF 8.0, element 20842, name: "Confirm change/release compliance"
// APQC PCF 8.0, element 20842, definition: "Ensure that change/release meets change guidelines set by the organization."
// Ours, printed from the slots below, name: "Confirm the obligations on a planned IT change"
// Ours, printed from the slots below, definition: "Confirm the obligations on a planned IT change, so that the business does what it must about a planned IT change, and can show that it did. What must or must not be done is stated by the obligation record, the publication policy record and the deployment standards decision. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and the change request record. That it was kept is shown by the change request record. What follows when it is not kept is stated by the obligation record. It starts when a change is planned. It reads the change request and obligation records. It is held to the publication policy record. The IT agent performs it. It writes the change request record."
export const e8_6_3_2: Element = {
  id: "8.6.3.2", level: 4, parent: E8_6_3,
  pcf_id: 20842,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ObligationTemplate, { of: ChangeRequest, words: "a planned IT change" }, {
    says: proposed([{ record: Obligation }, { record: PublicationPolicy }, { decision: DeploymentStandardsDecision }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    shown: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E8_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20843, name: "Assess IT change/release risk"
// APQC PCF 8.0, element 20843, definition: "Evaluating for any kind of risks or threats which could be caused due to IT change/release deployment."
// Ours, printed from the slots below, name: "Assess each risk to the services a planned IT change touches"
// Ours, printed from the slots below, definition: "Assess each risk to the services a planned IT change touches, so that what could harm the services a planned IT change touches is answered before it happens. What could happen is stated by the change request record. What would cause it is stated by the bug record, the configuration item record and the connection record. Its likelihood is stated by nothing, because a change request gives one risk level and does not say how likely each thing is. What it would do is stated by the configuration item record. What is done about it is stated by the change request record. Who answers for it is stated by the service record. When it is looked at again is stated by nothing, because a change request has no date for looking at its risk again. It starts when a change is planned. It reads the change request, bug, configuration item and connection records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record."
export const e8_6_3_3: Element = {
  id: "8.6.3.3", level: 4, parent: E8_6_3,
  pcf_id: 20843,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: ChangeRequest, words: "the services a planned IT change touches" }, {
    event: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    source: proposed([{ record: Bug }, { record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    likelihood: proposed({ none: "a change request gives one risk level and does not say how likely each thing is" }, TEMPLATE_DRAFT),
    effect: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    review: proposed({ none: "a change request has no date for looking at its risk again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Bug, place: "inside" },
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

// APQC PCF 8.0, element 20844, name: "Consolidate IT change"
// APQC PCF 8.0, element 20844, definition: "Integrate all forms of changes in IT in order to make more efficient use of resources and down time, and optimizing results."
// Ours, printed from the slots below, name: "Make the plan for one release that carries several IT changes"
// Ours, printed from the slots below, definition: "Make the plan for one release that carries several IT changes, so that those who work on one release that carries several IT changes reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request holds a window and no money or hours. What it takes for granted is stated by the service record. Whether it is on course is seen from the change request record. It is approved only by the delegation record. It starts when a change is planned. It reads the change request and service records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record."
export const e8_6_3_4: Element = {
  id: "8.6.3.4", level: 4, parent: E8_6_3,
  pcf_id: 20844,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "one release that carries several IT changes" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request holds a window and no money or hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Service }, TEMPLATE_DRAFT),
    progress: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("make more efficient use of resources", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20845, name: "Create and communicate deployment schedule"
// APQC PCF 8.0, element 20845, definition: "Defining and communicating the schedule for implementation to related stakeholders and functions."
// Ours, printed from the slots below, name: "Write and send the schedule for every planned IT change"
// Ours, printed from the slots below, definition: "Write and send the schedule for every planned IT change, so that everyone and everything every planned IT change needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the change request record. When each item starts and ends is stated by the deployment schedule record. Who and what each item needs is stated by the configuration item record and the team plan record. What must come before what is stated by the change request record. What gives way when two collide is stated by nothing, because no record says which IT change waits when two want the same hours. An item is moved only by the delegation record. It starts when the change request record is written. It reads the change request record. It is held to the publication policy and delegation records. The IT agent performs it. It compiles deployment schedule."
export const e8_6_3_5: Element = {
  id: "8.6.3.5", level: 4, parent: E8_6_3,
  pcf_id: 20845,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("write and send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ChangeRequest, words: "every planned IT change" }, {
    items: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    times: proposed({ record: DeploymentScheduleDocument }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: TeamPlan }], TEMPLATE_DRAFT),
    order: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which IT change waits when two want the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentScheduleDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangeRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20846, name: "Approve change/release deployment"
// APQC PCF 8.0, element 20846, definition: "Permitting for the change/release deployment. Approve deployment based on the evaluation of business impact due to change/release."
// Ours, printed from the slots below, name: "Make the decision about letting a planned IT change go ahead"
// Ours, printed from the slots below, definition: "Make the decision about letting a planned IT change go ahead, so that the choice about letting a planned IT change go ahead is made once, by the one who may make it, for reasons that can be read later. The question is stated by the change request record. What could be chosen is stated by the change request record. The options are judged by the deployment standards decision. What is known about each option is stated by the change request record. Who may decide is stated by the delegation record. What follows from it is stated by the change request record. It starts when a change is planned. It reads the change request record. It is held to the delegation record. The founder performs it. It writes the change request record."
export const e8_6_3_6: Element = {
  id: "8.6.3.6", level: 4, parent: E8_6_3,
  pcf_id: 20846,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ChangeRequest, words: "letting a planned IT change go ahead" }, {
    question: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    options: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    decider: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    consequences: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangeRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20847, name: "Document IT change/release outcome"
// APQC PCF 8.0, element 20847, definition: "Recording outcomes related to the change/release deployment."
// Ours, printed from the slots below, name: "Record the information about how an IT change went"
// Ours, printed from the slots below, definition: "Record the information about how an IT change went, so that anyone who may see it can rely on what is on record about how an IT change went. What it says is stated by the change request record. Where it comes from is stated by the software release record and the bug record. What it is used for is stated by deployment outcomes, which activity 8.6.1.6 computes. That it is right is shown by the software release record. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a change is planned. It reads the change request and bug records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record."
export const e8_6_3_7: Element = {
  id: "8.6.3.7", level: 4, parent: E8_6_3,
  pcf_id: 20847,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ChangeRequest, words: "how an IT change went" }, {
    holds: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    source: proposed([{ record: SoftwareRelease }, { record: Bug }], TEMPLATE_DRAFT),
    used_for: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    correct: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
