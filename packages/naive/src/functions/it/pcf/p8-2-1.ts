// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_2, E8_2_1, E8_2_1_4, E8_2_1_6, E8_2_5, E8_3_5, E8_3_8, E8_7_6, E8_7_7 } from "./handles.ts";
import { E5_3_2, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BusinessEnvironment, ControlTemplate, PolicyTemplate, StrategyTemplate, TechnologyTemplate } from "../../metamodel/head-nouns.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SignalType } from "../../../records/types/signal-type.record.ts";
import { Signal } from "../../../records/types/signal.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItAlignmentComputation = owed("it-alignment", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const TechnologyStrategyDecision = owed("technology-strategy", "decision", "a decision kind with no module yet", "technology strategy");
const ItAlignment = owed("it-alignment", "record-type", "a derived record type with no module yet");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const InitiativeChanged = owed("initiative-changed", "trigger", "an event with no module yet", "a strategic initiative changes");
const YearlyReviewDue = owed("yearly-review-due", "trigger", "a schedule with no module yet", "the yearly review falls due");

// APQC PCF 8.0, element 20653, name: "Define business technology and governance strategy"
// APQC PCF 8.0, element 20653, definition: "Defining the need of technology in business and systematic implementation of IT investments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). It comprises of assessing competitive technology components to ensure structural analysis, development, usage and security of technology for efficient business operations."
// Ours, printed from the slots below, name: "Decide the strategy for the technology the business uses and who governs it"
// Ours, printed from the slots below, definition: "Decide the strategy for the technology the business uses and who governs it, so that the separate choices about the technology the business uses and who governs it pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record and the constraints record. The approach chosen is stated by the technology strategy decision and the architecture principle record. What it chooses not to do is stated by the technology strategy decision. Why it should work is stated by the technology strategy decision and the strategic initiative record. Whether it works is seen from it alignment, which activity 8.2.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the goal, strategic initiative, constraints, industry anatomy, connection and configuration item records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the architecture principle record. It records the technology strategy decision. It computes it alignment."
export const e8_2_1: Element = {
  id: "8.2.1", level: 3, parent: E8_2,
  pcf_id: 20653,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: TechnologyStrategyDecision, words: "the technology the business uses and who governs it" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Swot }, { record: Constraints }], TEMPLATE_DRAFT),
    approach: proposed([{ decision: TechnologyStrategyDecision }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ decision: TechnologyStrategyDecision }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TechnologyStrategyDecision, type: "stored", place: "inside" },
    { record: ArchitecturePrinciple, type: "stored", place: "inside" },
    { record: ItAlignment, type: "computed", place: "inside", by: ItAlignmentComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: InitiativeChanged },
    { kind: "schedule", ref: YearlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure structural analysis", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: proposed([{"to":E8_2_5,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_3_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_7,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20654, name: "Build and maintain IT strategic intelligence"
// APQC PCF 8.0, element 20654, definition: "Building and maintaining intelligence towards changing organizational goals, supporting management, and operational or functional levels of the business. It is the ability to understand business trends that present threats or opportunities for IT in an organization."
// Ours, printed from the slots below, name: "Watch the business environment in the outside systems the business runs on"
// Ours, printed from the slots below, definition: "Watch the business environment in the outside systems the business runs on, so that the business sees what in the outside systems the business runs on can help or hinder its objectives, early enough to act on it. The conditions now are stated by the connection record and the signal record. Which way each condition moves is stated by the signal record. What each could do to the business is stated by the connection record and the configuration item record. What shows that it is so is stated by the signal record. What the business does about it is stated by the technology strategy decision. When it is read again is stated by the signal type record. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the connection and configuration item records. It is held to the decision rights and venture phase records. The IT agent performs it. It records the technology strategy decision."
export const e8_2_1_1: Element = {
  id: "8.2.1.1", level: 4, parent: E8_2_1,
  pcf_id: 20654,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessEnvironment, { of: Connection, words: "the outside systems the business runs on" }, {
    conditions: proposed([{ record: Connection }, { record: Signal }], TEMPLATE_DRAFT),
    direction: proposed({ record: Signal }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Signal }, TEMPLATE_DRAFT),
    answer: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    review: proposed({ record: SignalType }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20655, name: "Monitor and map current and emerging technologies"
// APQC PCF 8.0, element 20655, definition: "Monitoring and evaluating existing and forthcoming technologies to meet the current and future growth plans for business operations."
// Ours, printed from the slots below, name: "Track each technology open to the business's own IT"
// Ours, printed from the slots below, definition: "Track each technology open to the business's own IT, so that the business's own IT keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the goal record. How the product meets that need today is stated by the connection record and the service record. How fast it changes is stated by the industry anatomy record. What could replace it is stated by the technology assessment record and the technology strategy decision. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the industry anatomy and connection records. It is held to the decision rights and venture phase records. The IT agent performs it. It records the technology strategy decision."
export const e8_2_1_2: Element = {
  id: "8.2.1.2", level: 4, parent: E8_2_1,
  pcf_id: 20655,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: Connection, words: "the business's own IT" }, {
    need: proposed({ record: Goal }, TEMPLATE_DRAFT),
    today: proposed([{ record: Connection }, { record: Service }], TEMPLATE_DRAFT),
    pace: proposed({ record: IndustryAnatomy }, TEMPLATE_DRAFT),
    replacement: proposed([{ record: TechnologyAssessment }, { decision: TechnologyStrategyDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20656, name: "Define and communicate digital transformation strategy"
// APQC PCF 8.0, element 20656, definition: "Defining the integration of digital technology into business operations and service delivery, and convey the strategy to different segments of business. It is always backed by continuous improvement followed by periodic review and change per requirement of the business."
// Ours, printed from the slots below, name: "Set and share the strategy for moving the business's work onto digital systems"
// Ours, printed from the slots below, definition: "Set and share the strategy for moving the business's work onto digital systems, so that the separate choices about moving the business's work onto digital systems pull the same way. The goal it serves is stated by the goal record and the strategic initiative record. What stands in the way is stated by the swot record and the constraints record. The approach chosen is stated by the technology strategy decision. What it chooses not to do is stated by the technology strategy decision. Why it should work is stated by the technology strategy decision. Whether it works is seen from it alignment, which activity 8.2.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the goal, strategic initiative and constraints records. It is held to the decision rights and venture phase records. The founder performs it. It records the technology strategy decision."
export const e8_2_1_3: Element = {
  id: "8.2.1.3", level: 4, parent: E8_2_1,
  pcf_id: 20656,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("set and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: TechnologyStrategyDecision, words: "moving the business's work onto digital systems" }, {
    end: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Swot }, { record: Constraints }], TEMPLATE_DRAFT),
    approach: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_2_1 },
    { ref: VenturePhaseControl, source: E8_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20657, name: "Develop IT strategic alignment"
// APQC PCF 8.0, element 20657, definition: "Developing the process of aligning the organization's business divisions and staff members with the organization's planned objectives for IT."
// Ours, printed from the slots below, name: "Make the assessment of the fit between IT and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between IT and the business's goals, so that whether the fit between IT and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the technology strategy decision. It is held against the goal record and the strategic initiative record. The evidence is stated by the technology strategy decision and the project record. What was found is stated by it alignment, which activity 8.2.1.4 computes. Who judges is stated by nothing, because code works out the fit from the records. What is done about it is stated by the technology strategy decision. It starts when the technology strategy decision is taken. It reads the goal, strategic initiative and technology strategy records. It is held to the decision rights and venture phase records. The IT agent performs it. It computes it alignment."
export const e8_2_1_4: Element = {
  id: "8.2.1.4", level: 4, parent: E8_2_1,
  pcf_id: 20657,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Goal, words: "the fit between IT and the business's goals" }, {
    of: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    evidence: proposed([{ decision: TechnologyStrategyDecision }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItAlignmentComputation, from: E8_2_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the fit from the records" }, TEMPLATE_DRAFT),
    next: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItAlignment, type: "computed", place: "inside", by: ItAlignmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TechnologyStrategyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20658, name: "Articulate IT alignment principles"
// APQC PCF 8.0, element 20658, definition: "Systematic approach to clearly communicate and operate the usage of information technology as it relates to business objectives."
// Ours, printed from the slots below, name: "Write the policy on using IT to serve the business's goals"
// Ours, printed from the slots below, definition: "Write the policy on using IT to serve the business's goals, so that every case of using IT to serve the business's goals is decided the same way, without asking each time. The rules are stated by the architecture principle record. Whom and what they bind is stated by the architecture principle record. The figures it fixes are stated by nothing, because a principle sets no figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from it alignment, which activity 8.2.1.6 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the principle record has no date to read it again. It starts when the technology strategy decision is taken. It reads the technology strategy and constraints records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the architecture principle record."
export const e8_2_1_5: Element = {
  id: "8.2.1.5", level: 4, parent: E8_2_1,
  pcf_id: 20658,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: ArchitecturePrinciple, words: "using IT to serve the business's goals" }, {
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    binds: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    limits: proposed({ none: "a principle sets no figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the principle record has no date to read it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyStrategyDecision, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20659, name: "Maintain IT strategic alignment"
// APQC PCF 8.0, element 20659, definition: "Maintaining alignment of the organization's business divisions and staff members with the organization's planned objectives for IT."
// Ours, printed from the slots below, name: "Run the controls on keeping IT in step with the business's goals"
// Ours, printed from the slots below, definition: "Run the controls on keeping IT in step with the business's goals, so that a mistake or a fraud in keeping IT in step with the business's goals is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by it alignment, which activity 8.2.1.6 computes. It is performed by it alignment, which activity 8.2.1.6 computes. When it runs is stated by nothing, because the check is worked out on each read and has no set time. That it ran is shown by it alignment, which activity 8.2.1.6 computes. What follows when it fails is stated by the technology strategy decision. It starts when the technology strategy decision is taken. It reads the goal, strategic initiative, technology strategy and connection records. It is held to the decision rights and venture phase records. The IT agent performs it. It computes it alignment."
export const e8_2_1_6: Element = {
  id: "8.2.1.6", level: 4, parent: E8_2_1,
  pcf_id: 20659,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: TechnologyStrategyDecision, words: "keeping IT in step with the business's goals" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    by: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    when: proposed({ none: "the check is worked out on each read and has no set time" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    failed: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItAlignment, type: "computed", place: "inside", by: ItAlignmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TechnologyStrategyDecision, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
