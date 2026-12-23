// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_5, E13_5_2_1, E13_5_4, E13_5_4_2, E13_5_4_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, ChangeTemplate, CommunicationTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const KmAssessmentComputation = owed("km-assessment", "computation", "a computation with no module yet");
const KmApproachChangeDecision = owed("km-approach-change", "decision", "a decision kind with no module yet", "KM approach change");
const KmStrategyDecision = owed("km-strategy", "decision", "a decision kind with no module yet", "KM strategy");
const EmployeeCommunication = owed("employee-communication", "record-type", "the function views name it; its schema is not built");
const KmAssessment = owed("km-assessment", "record-type", "a derived record type with no module yet");
const KmEngagementRequest = owed("km-engagement", "request", "a request kind with no module yet", "KM engagement");
const KmItNeedsRequest = owed("km-it-needs", "request", "a request kind with no module yet", "KM IT needs");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const KmAssessmentFellBelowLine = owed("km-assessment-fell-below-line", "trigger", "an event with no module yet", "the KM assessment falls below a line");
const KmUseOutgrewInfrastructure = owed("km-use-outgrew-infrastructure", "trigger", "an event with no module yet", "use of the knowledge base outgrows its infrastructure");

// APQC PCF 8.0, element 20969, name: "Evolve and sustain KM capabilities"
// APQC PCF 8.0, element 20969, definition: "Developing resources for improved knowledge management and knowledge engineering. Suggested KPIs"
// Ours, printed from the slots below, name: "Sustain the capability for keeping knowledge as the business grows"
// Ours, printed from the slots below, definition: "Sustain the capability for keeping knowledge as the business grows, so that the business can do what keeping knowledge as the business grows asks of it when it is needed. What it lets the business do is stated by the KM strategy decision. How well it can do it today is stated by km assessment, which activity 13.5.2.1 computes. How well it needs to is stated by the metric record. It rests on the KM approach change decision, a KM engagement request that activity 13.5.4.2 raises and a KM IT needs request that activity 13.5.4.3 raises. What the shortfall costs is stated by nothing, because nobody has put a price on knowledge falling out of use. Who answers for it is stated by the KM strategy decision. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the km assessment record. It is held to the KM strategy record. The capabilities agent performs it. It records the KM approach change decision. It raises a KM engagement request and a KM IT needs request."
export const e13_5_4: Element = {
  id: "13.5.4", level: 3, parent: E13_5,
  pcf_id: 20969,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("sustain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: KnowledgeArticle, words: "keeping knowledge as the business grows" }, {
    does: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    level: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    needed: proposed({ record: Metric }, TEMPLATE_DRAFT),
    rests_on: proposed([{ decision: KmApproachChangeDecision }, { request: KmEngagementRequest, raised_by: E13_5_4_2 }, { request: KmItNeedsRequest, raised_by: E13_5_4_3 }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on knowledge falling out of use" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KmApproachChangeDecision, type: "stored", place: "inside" },
    { record: KmEngagementRequest, type: "stored", place: "inside" },
    { record: KmItNeedsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], VIEW_DRAFT),
  controls: proposed([{ ref: KmStrategyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: KmAssessmentFellBelowLine },
    { kind: "event", ref: KmUseOutgrewInfrastructure },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11113, name: "Enhance/Modify existing KM approaches"
// APQC PCF 8.0, element 11113, definition: "Leveraging KM evaluations and identified gap to enhance existing approaches."
// Ours, printed from the slots below, name: "Make each change to a way of keeping knowledge already in use"
// Ours, printed from the slots below, definition: "Make each change to a way of keeping knowledge already in use, so that a way of keeping knowledge already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by the KM approach change decision. Why it is made is stated by km assessment, which activity 13.5.2.1 computes. Whom and what it touches is stated by the KM approach change decision. What could go wrong is stated by nothing, because no risk is written down for a change of method. How it is undone is stated by nothing, because nothing written says how to go back to the old method. It is approved only by the decision rights record. That it took hold is shown by the metric reading record. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the km assessment record. It is held to the KM strategy record. The founder performs it. It records the KM approach change decision."
export const e13_5_4_1: Element = {
  id: "13.5.4.1", level: 4, parent: E13_5_4,
  pcf_id: 11113,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeArticle, words: "a way of keeping knowledge already in use" }, {
    from_to: proposed({ decision: KmApproachChangeDecision }, TEMPLATE_DRAFT),
    reason: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    touches: proposed({ decision: KmApproachChangeDecision }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for a change of method" }, TEMPLATE_DRAFT),
    back: proposed({ none: "nothing written says how to go back to the old method" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmApproachChangeDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: KmStrategyDecision, source: E13_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance existing approaches", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20970, name: "Sustain awareness and engagement"
// APQC PCF 8.0, element 20970, definition: "Developing awareness about available knowledge bases and promoting their use to maximize their impact."
// Ours, printed from the slots below, name: "Keep up the communication about the knowledge that is there to be used"
// Ours, printed from the slots below, definition: "Keep up the communication about the knowledge that is there to be used, so that the people the knowledge that is there to be used matters to know what they need to know, in time to use it. Whom it is for is stated by a KM engagement request that activity 13.5.4.2 raises. What it says is stated by a KM engagement request that activity 13.5.4.2 raises. In whose name it is sent is stated by the employee communication record. Where and when it reaches them is stated by the employee communication record. What it changed is seen from km assessment, which activity 13.5.2.1 computes. It goes out only once approved by the decision rights record. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the km assessment record. It is held to the KM strategy record. The capabilities agent performs it. It raises a KM engagement request."
export const e13_5_4_2: Element = {
  id: "13.5.4.2", level: 4, parent: E13_5_4,
  pcf_id: 20970,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.38), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: KnowledgeArticle, words: "the knowledge that is there to be used" }, {
    audience: proposed({ request: KmEngagementRequest, raised_by: E13_5_4_2 }, TEMPLATE_DRAFT),
    message: proposed({ request: KmEngagementRequest, raised_by: E13_5_4_2 }, TEMPLATE_DRAFT),
    sender: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    channel: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    effect: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmEngagementRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20971, name: "Expand KM infrastructure to meet demand"
// APQC PCF 8.0, element 20971, definition: "Augmenting available resources to better leverage the offerings of the organization to serve existing clients and to expand the client base."
// Ours, printed from the slots below, name: "Expand the system for finding knowledge as more people use it"
// Ours, printed from the slots below, definition: "Expand the system for finding knowledge as more people use it, so that those who rely on finding knowledge as more people use it can count on it to work, and know what happens when it does not. What it does for its users is stated by a KM IT needs request that activity 13.5.4.3 raises. What it is made of is stated by the knowledge sources record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by km assessment, which activity 13.5.2.1 computes. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the km assessment record. It is held to the KM strategy record. The capabilities agent performs it. It raises a KM IT needs request."
export const e13_5_4_3: Element = {
  id: "13.5.4.3", level: 4, parent: E13_5_4,
  pcf_id: 20971,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("expand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "finding knowledge as more people use it" }, {
    does: proposed({ request: KmItNeedsRequest, raised_by: E13_5_4_3 }, TEMPLATE_DRAFT),
    parts: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmItNeedsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet demand", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
