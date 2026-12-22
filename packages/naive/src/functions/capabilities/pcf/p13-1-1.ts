// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_1, E13_1_1, E13_1_1_4 } from "./handles.ts";
import { E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { E9_2_1, E9_2_3, E9_6_1, E9_6_2 } from "../../finance/pcf/handles.ts";
import { E3_5_4, E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, Governance, ResourceTemplate, RoleTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ElementRetirement } from "../../../records/types/element-retirement.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { ToolCatalog } from "../../../records/types/tool-catalog.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProcessGovernanceReviewComputation = owed("process-governance-review", "computation", "a computation with no module yet");
const AmendmentDecision = owed("amendment", "decision", "a decision kind with no module yet", "amendment to the process framework");
const GovernanceApproachDecision = owed("governance-approach", "decision", "a decision kind with no module yet", "governance approach");
const ImprovementMethodDecision = owed("improvement-method", "decision", "a decision kind with no module yet", "improvement method");
const ProcessGovernanceReview = owed("process-governance-review", "record-type", "a derived record type with no module yet");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const ProcessGovernanceReviewDue = owed("process-governance-review-due", "trigger", "a schedule with no module yet", "the process governance review falls due");
const ProcessWithoutOwner = owed("process-without-owner", "trigger", "an event with no module yet", "a process has no owner");

// APQC PCF 8.0, element 16379, name: "Establish and maintain process management governance"
// APQC PCF 8.0, element 16379, definition: "Defining and managing the organization's approach to governing business process management. Establish and manage tools to support the governance process. Assign ownership for all business processes. Perform activities to administer the governing process."
// Ours, printed from the slots below, name: "Establish the governance of how the business runs its processes"
// Ours, printed from the slots below, definition: "Establish the governance of how the business runs its processes, so that decisions about how the business runs its processes are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the governance approach decision, the amendment to the process framework decision and the improvement method decision. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the values record. Whether the rules are kept is seen from process governance review, which activity 13.1.1.4 computes. A broken rule is answered by nothing, because the design names no answer to a process with no owner or a late review. The governance itself changes only by the governance approach decision. It starts when the intake of a new business is finished, a process has no owner or the process governance review falls due. It reads the process, element retirement, people and team plan records. It is held to the decision rights, delegation and values records. The capabilities agent performs it. It writes the process record. It records the governance approach decision. It computes process governance review."
export const e13_1_1: Element = {
  id: "13.1.1", level: 3, parent: E13_1,
  pcf_id: 16379,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Process, words: "how the business runs its processes" }, {
    decisions: proposed([{ decision: GovernanceApproachDecision }, { decision: AmendmentDecision }, { decision: ImprovementMethodDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed({ record: Values }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ProcessGovernanceReviewComputation, from: E13_1_1_4 }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "the design names no answer to a process with no owner or a late review" }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Process, type: "stored", place: "inside" },
    { record: GovernanceApproachDecision, type: "stored", place: "inside" },
    { record: ProcessGovernanceReview, type: "computed", place: "inside", by: ProcessGovernanceReviewComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: Values, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ProcessWithoutOwner },
    { kind: "schedule", ref: ProcessGovernanceReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support the governance process", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: proposed([{"to":E3_5_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16380, name: "Define and manage governance approach"
// APQC PCF 8.0, element 16380, definition: "Outlining and managing the methodology for administering business process management (BPM). Define the method for setting standards and priorities for BPM efforts. Identify BPM governance leaders. Define BPM project participants' roles."
// Ours, printed from the slots below, name: "Make the decision about who sets the priorities and the rules for processes"
// Ours, printed from the slots below, definition: "Make the decision about who sets the priorities and the rules for processes, so that the choice about who sets the priorities and the rules for processes is made once, by the one who may make it, for reasons that can be read later. The question is stated by the governance approach decision. What could be chosen is stated by the governance approach decision. The options are judged by the values record. What is known about each option is stated by the process record, the people record and the team plan record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the governance approach decision. It starts when the intake of a new business is finished, a process has no owner or the process governance review falls due. It reads the process, people and team plan records. It is held to the decision rights, delegation and values records. The founder performs it. It records the governance approach decision."
export const e13_1_1_1: Element = {
  id: "13.1.1.1", level: 4, parent: E13_1_1,
  pcf_id: 16380,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: GovernanceApproachDecision, words: "who sets the priorities and the rules for processes" }, {
    question: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Values }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: GovernanceApproachDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_1_1 },
    { ref: Delegation, source: E13_1_1 },
    { ref: Values, source: E13_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16381, name: "Establish and maintain process tools and templates"
// APQC PCF 8.0, element 16381, definition: "Instituting, organizing, and maintaining the upkeep of the techniques used for business process management (BPM). Create and maintain templates of BPM tools that can be readily implemented, including process engine, business analytics, content management, and collaboration tools."
// Ours, printed from the slots below, name: "Set up the resources for writing down and running processes with the same templates and tools"
// Ours, printed from the slots below, definition: "Set up the resources for writing down and running processes with the same templates and tools, so that the work of writing down and running processes with the same templates and tools is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the process record. What is there is stated by the tool catalog record. When it is needed is stated by the process record. Where it comes from is stated by the tool catalog record. What it costs is stated by nothing, because no record says what the templates and tools for processes cost. What happens when there is not enough is stated by nothing, because no record says what happens to a process that has no template. It starts when the intake of a new business is finished, a process has no owner or the process governance review falls due. It reads the process and element retirement records. It is held to the decision rights, delegation and values records. The capabilities agent performs it. It writes the process record."
export const e13_1_1_2: Element = {
  id: "13.1.1.2", level: 4, parent: E13_1_1,
  pcf_id: 16381,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Process, words: "writing down and running processes with the same templates and tools" }, {
    what: proposed({ record: Process }, TEMPLATE_DRAFT),
    have: proposed({ record: ToolCatalog }, TEMPLATE_DRAFT),
    when: proposed({ record: Process }, TEMPLATE_DRAFT),
    from: proposed({ record: ToolCatalog }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the templates and tools for processes cost" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens to a process that has no template" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16382, name: "Assign and support process ownership"
// APQC PCF 8.0, element 16382, definition: "Assigning resources (employees) ownership of tasks. These include the responsibility of identifying, analyzing, and improving business processes in order to meet the goals and objectives such as increasing profits and performance, reducing costs, and accelerating schedules."
// Ours, printed from the slots below, name: "Assign each role in running and improving a process"
// Ours, printed from the slots below, definition: "Assign each role in running and improving a process, so that every part of running and improving a process has one holder who knows it is theirs. What its holder answers for is stated by the process record. What its holder may decide is stated by the decision rights record and the delegation record. What its holder must be able to do is stated by the skill record. Who holds it is stated by the process record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names who stands in for the owner of a process. It starts when the intake of a new business is finished, a process has no owner or the process governance review falls due. It reads the process, people and team plan records. It is held to the decision rights and delegation records. The capabilities agent performs it. It writes the process record."
export const e13_1_1_3: Element = {
  id: "13.1.1.3", level: 4, parent: E13_1_1,
  pcf_id: 16382,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: Process, words: "running and improving a process" }, {
    does: proposed({ record: Process }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ record: Skill }, TEMPLATE_DRAFT),
    holder: proposed({ record: Process }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for the owner of a process" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_1_1 },
    { ref: Delegation, source: E13_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16383, name: "Perform process governance activities"
// APQC PCF 8.0, element 16383, definition: "Implementing and executing activities for governing business processes. Execute activities that encourage participation, accountability, transparency, responsiveness, equity and inclusiveness, etc. within the business processes."
// Ours, printed from the slots below, name: "Run the assessment of the ownership and review of every process"
// Ours, printed from the slots below, definition: "Run the assessment of the ownership and review of every process, so that whether the ownership and review of every process is good enough is known from evidence, and something is done about it. What is looked at is stated by the process record and the element retirement record. It is held against the governance approach decision. The evidence is stated by the process record. What was found is stated by process governance review, which activity 13.1.1.4 computes. Who judges is stated by nothing, because code lists the processes that fall short, and no person judges them. What is done about it is stated by nothing, because the design names no answer to a process with no owner or a late review. It starts when the process record is written. It reads the process and element retirement records. It is held to the decision rights, delegation and values records. The capabilities agent performs it. It computes process governance review."
export const e13_1_1_4: Element = {
  id: "13.1.1.4", level: 4, parent: E13_1_1,
  pcf_id: 16383,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Process, words: "the ownership and review of every process" }, {
    of: proposed([{ record: Process }, { record: ElementRetirement }], TEMPLATE_DRAFT),
    against: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Process }, TEMPLATE_DRAFT),
    found: proposed({ computed: ProcessGovernanceReviewComputation, from: E13_1_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code lists the processes that fall short, and no person judges them" }, TEMPLATE_DRAFT),
    next: proposed({ none: "the design names no answer to a process with no owner or a late review" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessGovernanceReview, type: "computed", place: "inside", by: ProcessGovernanceReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
