// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_1, E13_1_3, E13_1_3_2, E13_1_5 } from "./handles.ts";
import { E8_2_1 } from "../../it/pcf/handles.ts";
import { E3_5_4, E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CommunicationTemplate, ControlTemplate, DecisionTemplate, InformationTemplate, KnowledgeTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { DataModel } from "../../../records/types/data-model.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../records/types/element-retirement.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const GovernanceApproachDecision = owed("governance-approach", "decision", "a decision kind with no module yet", "governance approach");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FrameworkAmendmentAccepted = owed("framework-amendment-accepted", "trigger", "an event with no module yet", "an amendment to the process framework is accepted");
const ProcessAdopted = owed("process-adopted", "trigger", "an event with no module yet", "a process is adopted");
const ProcessRevisionRequested = owed("process-revision-requested", "trigger", "a request with no module yet", "a request to revise a process arrives");

// APQC PCF 8.0, element 16387, name: "Define processes"
// APQC PCF 8.0, element 16387, definition: "Outlining and establishing the business processes of the organization. Scope, analyze, map, and publish processes for the employees who may require it."
// Ours, printed from the slots below, name: "Define the process for each kind of work the business takes on"
// Ours, printed from the slots below, definition: "Define the process for each kind of work the business takes on, so that each kind of work the business takes on comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the quality plan record and the governance approach decision. What comes out is stated by the process record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process, element retirement, quality plan, knowledge article and benchmark comparison records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3: Element = {
  id: "13.1.3", level: 3, parent: E13_1,
  pcf_id: 16387,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "each kind of work the business takes on" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: QualityPlan }, { decision: GovernanceApproachDecision }], TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: GovernanceApproachDecision, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProcessAdopted },
    { kind: "event", ref: FrameworkAmendmentAccepted },
    { kind: "request", ref: ProcessRevisionRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E8_2_1,"kind":"input"},{"to":E13_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16388, name: "Scope processes"
// APQC PCF 8.0, element 16388, definition: "Defining the extent and limits of business processes. Define the range and diversity of all the set of activities and tasks that, once completed, will accomplish an organizational goal."
// Ours, printed from the slots below, name: "Make the decision about where each process starts and ends"
// Ours, printed from the slots below, definition: "Make the decision about where each process starts and ends, so that the choice about where each process starts and ends is made once, by the one who may make it, for reasons that can be read later. The question is stated by the process record. What could be chosen is stated by nothing, because no record holds the other places a process could start or end. The options are judged by the governance approach decision. What is known about each option is stated by the process record and the element retirement record. Who may decide is stated by the decision rights record. What follows from it is stated by the process record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process and element retirement records. It is held to the governance approach record. The capabilities agent performs it. It writes the process record."
export const e13_1_3_1: Element = {
  id: "13.1.3.1", level: 4, parent: E13_1_3,
  pcf_id: 16388,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.37), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Process, words: "where each process starts and ends" }, {
    question: proposed({ record: Process }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record holds the other places a process could start or end" }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: ElementRetirement }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: GovernanceApproachDecision, source: E13_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16389, name: "Analyze processes"
// APQC PCF 8.0, element 16389, definition: "Assessing and examining the set of activities and tasks that, once completed, will accomplish an organizational goal. Create a business process model that captures how a business process works and how individuals from different groups work together to achieve a business goal."
// Ours, printed from the slots below, name: "Make the assessment of the way each process runs today"
// Ours, printed from the slots below, definition: "Make the assessment of the way each process runs today, so that whether the way each process runs today is good enough is known from evidence, and something is done about it. What is looked at is stated by the process record. It is held against the benchmark comparison record and the knowledge article record. The evidence is stated by the process record and the metric reading record. What was found is stated by the process record. Who judges is stated by the process record. What is done about it is stated by the process record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process, knowledge article and benchmark comparison records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3_2: Element = {
  id: "13.1.3.2", level: 4, parent: E13_1_3,
  pcf_id: 16389,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Process, words: "the way each process runs today" }, {
    of: proposed({ record: Process }, TEMPLATE_DRAFT),
    against: proposed([{ record: BenchmarkComparison }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: MetricReading }], TEMPLATE_DRAFT),
    found: proposed({ record: Process }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve a business goal", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20140, name: "Identify published best practices"
// APQC PCF 8.0, element 20140, definition: "Realizing those practices and procedures that are the most effective to the success of the business and making that information available."
// Ours, printed from the slots below, name: "Find the knowledge about how others do the same work best"
// Ours, printed from the slots below, definition: "Find the knowledge about how others do the same work best, so that what was learned about how others do the same work best is used by those who were not there. What was learned is stated by the knowledge article record. That it is so is shown by the benchmark comparison record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record and the process record. When it stops being true is stated by the knowledge article record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the knowledge article and benchmark comparison records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3_2_1: Element = {
  id: "13.1.3.2.1", level: 5, parent: E13_1_3_2,
  pcf_id: 20140,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: Process, words: "how others do the same work best" }, {
    learned: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ record: KnowledgeArticle }, { record: Process }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21452, name: "Identify and denote process control points"
// APQC PCF 8.0, element 21452, definition: "Establishment of a \"checkpoint\" in a process that prevents the process from continuing unless all requirements are satisfied."
// Ours, printed from the slots below, name: "Set the controls on the steps of a process"
// Ours, printed from the slots below, definition: "Set the controls on the steps of a process, so that a mistake or a fraud in the steps of a process is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the process record. It is performed by the process record. When it runs is stated by the process record. That it ran is shown by nothing, because no record yet keeps which checks a run of a process has passed. What follows when it fails is stated by the quality plan record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process and quality plan records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3_3: Element = {
  id: "13.1.3.3", level: 4, parent: E13_1_3,
  pcf_id: 21452,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Process, words: "the steps of a process" }, {
    risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: Process }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    when: proposed({ record: Process }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "no record yet keeps which checks a run of a process has passed" }, TEMPLATE_DRAFT),
    failed: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: QualityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16390, name: "Model and document processes"
// APQC PCF 8.0, element 16390, definition: "Defining what a business entity does, who is responsible, to what standard a business process should be completed, and how the success of a business process can be determined. Identify processes, gather information gathering, interview participants, map processes, and perform analysis."
// Ours, printed from the slots below, name: "Write down the information about how each step of a process is done"
// Ours, printed from the slots below, definition: "Write down the information about how each step of a process is done, so that anyone who may see it can rely on what is on record about how each step of a process is done. What it says is stated by the process record. Where it comes from is stated by the process record and the knowledge article record. What it is used for is stated by the process record. That it is right is shown by the process record. Who may see and change it is stated by the data model record. How long it is kept is stated by nothing, because no record says how long an old version of a process is kept. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process and knowledge article records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3_4: Element = {
  id: "13.1.3.4", level: 4, parent: E13_1_3,
  pcf_id: 16390,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Process, words: "how each step of a process is done" }, {
    holds: proposed({ record: Process }, TEMPLATE_DRAFT),
    source: proposed([{ record: Process }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Process }, TEMPLATE_DRAFT),
    correct: proposed({ record: Process }, TEMPLATE_DRAFT),
    access: proposed({ record: DataModel }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an old version of a process is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16391, name: "Publish processes"
// APQC PCF 8.0, element 16391, definition: "Disclosing the information available on business processes. Ensure the availability of the information regarding the business processes to all process team members, business stakeholders, and process owners. Use BPM software, as well as business process diagrams and documents that help depict the required information."
// Ours, printed from the slots below, name: "Send out the communication about a new or changed process"
// Ours, printed from the slots below, definition: "Send out the communication about a new or changed process, so that the people a new or changed process matters to know what they need to know, in time to use it. Whom it is for is stated by the process record. What it says is stated by the process record. In whose name it is sent is stated by the process record. Where and when it reaches them is stated by nothing, because no record says where the people who run a process are told about it. What it changed is seen from the process record. It goes out only once approved by the decision rights record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process record. It is held to the decision rights record. The founder performs it. It writes the process record."
export const e13_1_3_5: Element = {
  id: "13.1.3.5", level: 4, parent: E13_1_3,
  pcf_id: 16391,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.37), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Process, words: "a new or changed process" }, {
    audience: proposed({ record: Process }, TEMPLATE_DRAFT),
    message: proposed({ record: Process }, TEMPLATE_DRAFT),
    sender: proposed({ record: Process }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where the people who run a process are told about it" }, TEMPLATE_DRAFT),
    effect: proposed({ record: Process }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
