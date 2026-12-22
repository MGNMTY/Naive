// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_2_1, E13_9_3, E13_10, E13_10_1, E13_10_1_1, E13_10_1_1_1, E13_10_1_2, E13_10_1_5 } from "./handles.ts";
import { E10_1_4, E10_4_4, E10_4_7, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E3_3_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_2, E2_3_1, E2_3_3 } from "../../products/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E4_1_1, E4_2_1, E4_2_3, E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, GoalTemplate, Governance, MetricTemplate, PlanTemplate, PolicyTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Decision } from "../../../records/types/decision.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SustainabilityPolicyDecision = owed("sustainability-policy", "decision", "a decision kind with no module yet", "sustainability policy");
const SustainabilityStatementDocument = owed("sustainability-statement", "document-kind", "a document kind with no module yet", "sustainability statement");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const DisclosureObligationsRequest = owed("disclosure-obligations", "request", "a request kind with no module yet", "disclosure obligations");
const SustainabilityGoalsRequest = owed("sustainability-goals", "request", "a request kind with no module yet", "sustainability goals");
const SustainabilityProjectRequest = owed("sustainability-project", "request", "a request kind with no module yet", "sustainability project");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DisclosureDutyArisen = owed("disclosure-duty-arisen", "trigger", "an event with no module yet", "a disclosure duty arises");
const SustainabilityStrategyAccepted = owed("sustainability-strategy-accepted", "trigger", "an event with no module yet", "Strategy's sustainability strategy is accepted");

// APQC PCF 8.0, element 21589, name: "Develop sustainability capability"
// APQC PCF 8.0, element 21589, definition: "Developing sustainability (ESG) capabilities for the organization. Understand and communicate legal, regulatory, and social/environmental requirements. Establish policies, objectives, guidelines and approaches for ESG efforts and reporting."
// Ours, printed from the slots below, name: "Develop the capability for meeting sustainability duties and goals"
// Ours, printed from the slots below, definition: "Develop the capability for meeting sustainability duties and goals, so that the business can do what meeting sustainability duties and goals asks of it when it is needed. What it lets the business do is stated by the sustainability policy decision. How well it can do it today is stated by the metric reading record. How well it needs to is stated by the obligation record and the goal record. It rests on a sustainability project request that activity 13.10.1.5 raises and the metric record. What the shortfall costs is stated by nothing, because nobody has put a price on falling short of these duties and goals. Who answers for it is stated by the sustainability policy decision. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy, obligation, supplier, relationship and money summary records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It writes the metric record. It records the sustainability policy decision. It raises a sustainability goals request, a disclosure obligations request and a sustainability project request."
export const e13_10_1: Element = {
  id: "13.10.1", level: 3, parent: E13_10,
  pcf_id: 21589,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: Metric, words: "meeting sustainability duties and goals" }, {
    does: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    level: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Obligation }, { record: Goal }], TEMPLATE_DRAFT),
    rests_on: proposed([{ request: SustainabilityProjectRequest, raised_by: E13_10_1_5 }, { record: Metric }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on falling short of these duties and goals" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: SustainabilityGoalsRequest, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
    { record: SustainabilityProjectRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SustainabilityStrategyAccepted },
    { kind: "event", ref: DisclosureDutyArisen },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E4_2_1,"kind":"control"},{"to":E2_1_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_3_7,"kind":"control"},{"to":E4_1_1,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E10_4_4,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E13_9_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21590, name: "Identify sustainability requirements"
// APQC PCF 8.0, element 21590, definition: "Identifying, documenting, and communicating sustainability requirements. Closely examine all standards and matters of compliance relating to ESG. Determine protocols or standards to comply with, set by regulatory agencies or the organizations stakeholders."
// Ours, printed from the slots below, name: "Identify each requirement of a sustainable business"
// Ours, printed from the slots below, definition: "Identify each requirement of a sustainable business, so that whoever makes a sustainable business, and whoever checks it, mean the same thing by done. What must hold is stated by the sustainability policy decision. Where it comes from is stated by the obligation record, the long term strategy record and the relationship record. What must meet it is stated by the supplier record and the process record. By when it must hold is stated by the obligation record. That it holds is shown by the metric record and the obligation record. It is changed or dropped only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy, obligation, supplier and relationship records. It is held to the publication policy record. The capabilities agent performs it. It records the sustainability policy decision. It raises a disclosure obligations request."
export const e13_10_1_1: Element = {
  id: "13.10.1.1", level: 4, parent: E13_10_1,
  pcf_id: 21590,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.42), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Obligation, words: "a sustainable business" }, {
    must_hold: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: LongTermStrategy }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Supplier }, { record: Process }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed([{ record: Metric }, { record: Obligation }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21591, name: "Define sustainability disclosure requirements"
// APQC PCF 8.0, element 21591, definition: "Defining and communicating sustainability disclosure requirements. Clarify and align disclosure requirements to other organizational reporting requirements and needs. Integrate preparation and reporting activities."
// Ours, printed from the slots below, name: "Define each requirement of public statements on sustainability"
// Ours, printed from the slots below, definition: "Define each requirement of public statements on sustainability, so that whoever makes public statements on sustainability, and whoever checks it, mean the same thing by done. What must hold is stated by a disclosure obligations request that task 13.10.1.1.1 raises and the sustainability policy decision. Where it comes from is stated by the obligation record and the relationship record. What must meet it is stated by the sustainability statement record. By when it must hold is stated by the obligation record. That it holds is shown by the publication policy record. It is changed or dropped only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the obligation and relationship records. It is held to the publication policy record. The capabilities agent performs it. It records the sustainability policy decision. It raises a disclosure obligations request."
export const e13_10_1_1_1: Element = {
  id: "13.10.1.1.1", level: 5, parent: E13_10_1_1,
  pcf_id: 21591,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Obligation, words: "public statements on sustainability" }, {
    must_hold: proposed([{ request: DisclosureObligationsRequest, raised_by: E13_10_1_1_1 }, { decision: SustainabilityPolicyDecision }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21592, name: "Define sustainability governance requirements"
// APQC PCF 8.0, element 21592, definition: "Defining governance requirements for sustainability. Include structure, roles, alignment to organization models, processes and standards to be applied."
// Ours, printed from the slots below, name: "Define the governance of sustainability"
// Ours, printed from the slots below, definition: "Define the governance of sustainability, so that decisions about sustainability are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the sustainability policy decision. Who holds each decision is stated by the decision rights record. Each decision is held to the long term strategy record and the obligation record. Whether the rules are kept is seen from the metric record. A broken rule is answered by nothing, because nothing written says what follows when a sustainability rule is broken. The governance itself changes only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy and obligation records. It is held to the publication policy record. The capabilities agent performs it. It records the sustainability policy decision."
export const e13_10_1_1_2: Element = {
  id: "13.10.1.1.2", level: 5, parent: E13_10_1_1,
  pcf_id: 21592,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Decision, words: "sustainability" }, {
    decisions: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: LongTermStrategy }, { record: Obligation }], TEMPLATE_DRAFT),
    watching: proposed({ record: Metric }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "nothing written says what follows when a sustainability rule is broken" }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21593, name: "Define sustainability functional and performance requirements"
// APQC PCF 8.0, element 21593, definition: "Defining functional and performance requirements for sustainability. Align with ESG strategies, goals, and the implementation of sustainability efforts across the organization, provide a roadmap and visibility to shared and collective requirements."
// Ours, printed from the slots below, name: "Define each requirement of the work each team and supplier does for sustainability"
// Ours, printed from the slots below, definition: "Define each requirement of the work each team and supplier does for sustainability, so that whoever makes the work each team and supplier does for sustainability, and whoever checks it, mean the same thing by done. What must hold is stated by the sustainability policy decision. Where it comes from is stated by the long term strategy record and the obligation record. What must meet it is stated by the process record and the supplier record. By when it must hold is stated by nothing, because the decision gives no date by which the work must meet it. That it holds is shown by the metric record. It is changed or dropped only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy, obligation and supplier records. It is held to the publication policy record. The capabilities agent performs it. It records the sustainability policy decision."
export const e13_10_1_1_3: Element = {
  id: "13.10.1.1.3", level: 5, parent: E13_10_1_1,
  pcf_id: 21593,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Process, words: "the work each team and supplier does for sustainability" }, {
    must_hold: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: LongTermStrategy }, { record: Obligation }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Process }, { record: Supplier }], TEMPLATE_DRAFT),
    due: proposed({ none: "the decision gives no date by which the work must meet it" }, TEMPLATE_DRAFT),
    check: proposed({ record: Metric }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21594, name: "Establish sustainability goals/objectives"
// APQC PCF 8.0, element 21594, definition: "Establishing organizational sustainability goals/objectives. Gather, align, and promote organization-wide sustainability goals that collectively address the overall sustainability requirements. Ensure the goals are measurable and have qualitative and quantitative targets."
// Ours, printed from the slots below, name: "Set each goal for sustainability"
// Ours, printed from the slots below, definition: "Set each goal for sustainability, so that everyone working on sustainability can tell what is meant to become true, and whether it has. What is true once it is met is stated by a sustainability goals request that activity 13.10.1.2 raises and the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the long term strategy record. It is set, and changed, only by the decision rights record. It starts when the sustainability policy decision is taken. It reads the long term strategy and sustainability policy records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It raises a sustainability goals request."
export const e13_10_1_2: Element = {
  id: "13.10.1.2", level: 4, parent: E13_10_1,
  pcf_id: 21594,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "sustainability" }, {
    true_when: proposed([{ request: SustainabilityGoalsRequest, raised_by: E13_10_1_2 }, { record: Goal }], TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityGoalsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: SustainabilityPolicyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21595, name: "Create sustainability policies"
// APQC PCF 8.0, element 21595, definition: "Establishing, documenting, and communicating sustainability policies. Develop policies, written procedures, and supporting tools to dictate how the organization will meet policy requirements."
// Ours, printed from the slots below, name: "Write the policy on choices that touch people or the environment"
// Ours, printed from the slots below, definition: "Write the policy on choices that touch people or the environment, so that every case of choices that touch people or the environment is decided the same way, without asking each time. The rules are stated by the sustainability policy decision. Whom and what they bind is stated by the sustainability policy decision. The figures it fixes are stated by the sustainability policy decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the metric record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy and obligation records. It is held to the decision rights record. The founder performs it. It records the sustainability policy decision."
export const e13_10_1_3: Element = {
  id: "13.10.1.3", level: 4, parent: E13_10_1,
  pcf_id: 21595,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "choices that touch people or the environment" }, {
    rules: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    binds: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    limits: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: Metric }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_10_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to dictate how the organization will meet policy requirements", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21596, name: "Define sustainability measures"
// APQC PCF 8.0, element 21596, definition: "Defining sustainability measures. Provide organization-wide measures, to include data collection strategies, calculations, analytics, and reporting formats."
// Ours, printed from the slots below, name: "Define each metric of sustainability"
// Ours, printed from the slots below, definition: "Define each metric of sustainability, so that how sustainability is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the sustainability policy decision is taken or the sustainability goals request is raised. It reads the sustainability policy and sustainability goals records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It writes the metric record."
export const e13_10_1_4: Element = {
  id: "13.10.1.4", level: 4, parent: E13_10_1,
  pcf_id: 21596,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "sustainability" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SustainabilityPolicyDecision, place: "inside" },
    { record: SustainabilityGoalsRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21597, name: "Create sustainability plan(s)"
// APQC PCF 8.0, element 21597, definition: "Creating sustainability plans. Develop and socialize sustainability plans for the organization, functional units, and support services. Ensure alignment to sustainability requirements, goals, and governance."
// Ours, printed from the slots below, name: "Draw up the plan for reaching the sustainability goals"
// Ours, printed from the slots below, definition: "Draw up the plan for reaching the sustainability goals, so that those who work on reaching the sustainability goals reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by a sustainability project request that activity 13.10.1.5 raises and the project record. Who does each part is stated by the project record. By when each part is done is stated by the project record. The money and hours it may use are stated by the project record. What it takes for granted is stated by nothing, because the project has no field for what it takes for granted. Whether it is on course is seen from the project record. It is approved only by the decision rights record. It starts when the sustainability policy decision is taken or the sustainability goals request is raised. It reads the sustainability policy, sustainability goals and money summary records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It raises a sustainability project request."
export const e13_10_1_5: Element = {
  id: "13.10.1.5", level: 4, parent: E13_10_1,
  pcf_id: 21597,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Project, words: "reaching the sustainability goals" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ request: SustainabilityProjectRequest, raised_by: E13_10_1_5 }, { record: Project }], TEMPLATE_DRAFT),
    who: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the project has no field for what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityProjectRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SustainabilityPolicyDecision, place: "inside" },
    { record: SustainabilityGoalsRequest, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
