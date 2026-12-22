// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_4_3_4, E13_5, E13_5_2_1, E13_5_2_2, E13_5_3, E13_5_3_3, E13_5_3_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, ChangeTemplate, DesignTemplate, MetricTemplate, ResourceTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeAdoptionComputation = owed("change-adoption", "computation", "a computation with no module yet");
const KmAssessmentComputation = owed("km-assessment", "computation", "a computation with no module yet");
const ResourceAvailabilityComputation = owed("resource-availability", "computation", "a computation with no module yet");
const KmApproachesDecision = owed("km-approaches", "decision", "a decision kind with no module yet", "KM approaches");
const KmStrategyDecision = owed("km-strategy", "decision", "a decision kind with no module yet", "KM strategy");
const KmAssessment = owed("km-assessment", "record-type", "a derived record type with no module yet");
const KmChangeRequest = owed("km-change", "request", "a request kind with no module yet", "KM change");
const KmItNeedsRequest = owed("km-it-needs", "request", "a request kind with no module yet", "KM IT needs");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const KmApproachGapFound = owed("km-approach-gap-found", "trigger", "an event with no module yet", "the KM assessment names a gap an approach must close");
const KmStrategyDecided = owed("km-strategy-decided", "trigger", "an event with no module yet", "the KM strategy is decided");

// APQC PCF 8.0, element 20965, name: "Design and implement KM capabilities"
// APQC PCF 8.0, element 20965, definition: "Creating knowledge bases and other repositories to preserve and develop company expertise, and to train new employees."
// Ours, printed from the slots below, name: "Build the capability for keeping knowledge in new ways"
// Ours, printed from the slots below, definition: "Build the capability for keeping knowledge in new ways, so that the business can do what keeping knowledge in new ways asks of it when it is needed. What it lets the business do is stated by the KM approaches decision. How well it can do it today is stated by km assessment, which activity 13.5.2.1 computes. How well it needs to is stated by the KM strategy decision. It rests on a KM IT needs request that activity 13.5.3.4 raises, a KM change request that activity 13.5.3.3 raises and the connection record. What the shortfall costs is stated by nothing, because nobody has put a price on staying with the old ways. Who answers for it is stated by the KM strategy decision. It starts when the KM strategy is decided or the KM assessment names a gap an approach must close. It reads the km assessment, knowledge article and connection records. It is held to the KM strategy record. The capabilities agent performs it. It writes the metric record. It records the KM approaches decision. It raises a KM change request and a KM IT needs request."
export const e13_5_3: Element = {
  id: "13.5.3", level: 3, parent: E13_5,
  pcf_id: 20965,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: KnowledgeArticle, words: "keeping knowledge in new ways" }, {
    does: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    level: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    needed: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rests_on: proposed([{ request: KmItNeedsRequest, raised_by: E13_5_3_4 }, { request: KmChangeRequest, raised_by: E13_5_3_3 }, { record: Connection }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on staying with the old ways" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KmApproachesDecision, type: "stored", place: "inside" },
    { record: KmChangeRequest, type: "stored", place: "inside" },
    { record: KmItNeedsRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KmAssessment, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: KmStrategyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: KmStrategyDecided },
    { kind: "event", ref: KmApproachGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to preserve and develop company expertise , and to train new employees", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11114, name: "Develop new KM approaches"
// APQC PCF 8.0, element 11114, definition: "Designing new policies, procedures, and guidelines to support knowledge management."
// Ours, printed from the slots below, name: "Develop the design of each new way of keeping knowledge"
// Ours, printed from the slots below, definition: "Develop the design of each new way of keeping knowledge, so that whoever makes each new way of keeping knowledge knows what to make, and it does what it is for once made. What it must do is stated by the KM approaches decision. Its parts, and how they fit, are stated by the KM approaches decision. How it behaves in use is stated by the KM approaches decision. What it must stay within is stated by the KM strategy decision. Why this was chosen is stated by km assessment, which activity 13.5.2.2 computes. That it works is shown by the metric reading record. It is approved only by the decision rights record. It starts when the KM strategy is decided or the KM assessment names a gap an approach must close. It reads the km assessment and knowledge article records. It is held to the KM strategy record. The founder performs it. It records the KM approaches decision."
export const e13_5_3_1: Element = {
  id: "13.5.3.1", level: 4, parent: E13_5_3,
  pcf_id: 11114,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: KnowledgeArticle, words: "each new way of keeping knowledge" }, {
    does: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    limits: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    why: proposed({ computed: KmAssessmentComputation, from: E13_5_2_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmApproachesDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KmAssessment, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: KmStrategyDecision, source: E13_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support knowledge management", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20966, name: "Design resource model for KM approaches"
// APQC PCF 8.0, element 20966, definition: "Creating a model to describe resources and approaches to organization's knowledge management. Establish standards and guidelines to be followed."
// Ours, printed from the slots below, name: "Work out the resources for each new way of keeping knowledge"
// Ours, printed from the slots below, definition: "Work out the resources for each new way of keeping knowledge, so that the work of each new way of keeping knowledge is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by nothing, because the ask goes to Human Capital and no request carries it yet. What is there is stated by resource availability, which activity 5.1.2.3 computes. When it is needed is stated by the KM approaches decision. Where it comes from is stated by the team plan record. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because nothing written says what is dropped when people or money run short. It starts when the KM approaches decision is taken. It reads the KM approaches record. It is held to the KM strategy record. The capabilities agent performs it."
export const e13_5_3_2: Element = {
  id: "13.5.3.2", level: 4, parent: E13_5_3,
  pcf_id: 20966,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: TeamPlan, words: "each new way of keeping knowledge" }, {
    what: proposed({ none: "the ask goes to Human Capital and no request carries it yet" }, TEMPLATE_DRAFT),
    have: proposed({ computed: ResourceAvailabilityComputation }, TEMPLATE_DRAFT),
    when: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    from: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "nothing written says what is dropped when people or money run short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design asks a resource model of Human Capital, and the process lists no request that carries it"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11115, name: "Implement new KM approaches"
// APQC PCF 8.0, element 11115, definition: "Implementing new policies, procedures, and guidelines to support knowledge management."
// Ours, printed from the slots below, name: "Carry out each change to daily work that a new way of keeping knowledge brings"
// Ours, printed from the slots below, definition: "Carry out each change to daily work that a new way of keeping knowledge brings, so that daily work that a new way of keeping knowledge brings is altered on purpose, and what depended on the old way still works. What is altered is stated by a KM change request that activity 13.5.3.3 raises. Why it is made is stated by the KM approaches decision. Whom and what it touches is stated by the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when the KM approaches decision is taken. It reads the KM approaches record. It is held to the KM strategy record. The capabilities agent performs it. It raises a KM change request."
export const e13_5_3_3: Element = {
  id: "13.5.3.3", level: 4, parent: E13_5_3,
  pcf_id: 11115,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangeRequest, words: "daily work that a new way of keeping knowledge brings" }, {
    from_to: proposed({ request: KmChangeRequest, raised_by: E13_5_3_3 }, TEMPLATE_DRAFT),
    reason: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    touches: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support knowledge management", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20967, name: "Leverage and enhance IT for KM approaches"
// APQC PCF 8.0, element 20967, definition: "Using existing technologies to improve an organization’s knowledge management processes. Research available third-party offerings. Develop proprietary solutions. Employ knowledge engineers, data scientists and other relevant personnel."
// Ours, printed from the slots below, name: "Improve the system for keeping and finding knowledge"
// Ours, printed from the slots below, definition: "Improve the system for keeping and finding knowledge, so that those who rely on keeping and finding knowledge can count on it to work, and know what happens when it does not. What it does for its users is stated by a KM IT needs request that activity 13.5.3.4 raises. What it is made of is stated by the knowledge sources record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the knowledge article record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the KM approaches decision is taken. It reads the KM approaches and connection records. It is held to the KM strategy record. The capabilities agent performs it. It raises a KM IT needs request."
export const e13_5_3_4: Element = {
  id: "13.5.3.4", level: 4, parent: E13_5_3,
  pcf_id: 20967,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "keeping and finding knowledge" }, {
    does: proposed({ request: KmItNeedsRequest, raised_by: E13_5_3_4 }, TEMPLATE_DRAFT),
    parts: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmItNeedsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KmApproachesDecision, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20968, name: "Develop measures"
// APQC PCF 8.0, element 20968, definition: "Creating metrics that can be used to systematically describe KM approaches and capabilities. Choose applicable scales, benchmarks and units of measure. Determine required precision and error rates."
// Ours, printed from the slots below, name: "Define each metric of each new way of keeping knowledge"
// Ours, printed from the slots below, definition: "Define each metric of each new way of keeping knowledge, so that how each new way of keeping knowledge is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the KM approaches decision is taken. It reads the KM approaches record. It is held to the KM strategy record. The capabilities agent performs it. It writes the metric record."
export const e13_5_3_5: Element = {
  id: "13.5.3.5", level: 4, parent: E13_5_3,
  pcf_id: 20968,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: KnowledgeArticle, words: "each new way of keeping knowledge" }, {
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
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to systematically describe KM approaches and capabilities", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
