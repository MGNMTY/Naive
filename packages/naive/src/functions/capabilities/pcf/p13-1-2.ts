// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_1, E13_1_1_4, E13_1_2, E13_1_5_1 } from "./handles.ts";
import { E6_2_2, E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { E9_2_1, E9_2_3, E9_6_1, E9_6_2 } from "../../finance/pcf/handles.ts";
import { E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_4, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E4_2_4, E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, ClassificationTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../records/types/element-retirement.record.ts";
import { Pcf } from "../../../records/types/pcf.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ImprovementOpportunitiesComputation = owed("improvement-opportunities", "computation", "a computation with no module yet");
const ProcessGovernanceReviewComputation = owed("process-governance-review", "computation", "a computation with no module yet");
const MembershipTestControl = owed("membership-test", "control", "a rule the function views name, with no module yet", "membership test");
const ShippedElementModulesControl = owed("shipped-element-modules", "control", "a rule the function views name, with no module yet", "shipped element modules");
const AmendmentDecision = owed("amendment", "decision", "a decision kind with no module yet", "amendment to the process framework");
const GovernanceApproachDecision = owed("governance-approach", "decision", "a decision kind with no module yet", "governance approach");
const ProcessFrameworkDocument = owed("process-framework", "document-kind", "a document kind with no module yet", "process framework");
const ImprovementOpportunities = owed("improvement-opportunities", "record-type", "a derived record type with no module yet");
const Need = owed("need", "record-type", "the function views name it; its schema is not built");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ElementRetirementRequested = owed("element-retirement-requested", "trigger", "a request with no module yet", "a person asks to retire an element");
const FrameworkImprovementFound = owed("framework-improvement-found", "trigger", "an event with no module yet", "Improve processes finds an improvement that changes the framework");
const NeedReachedProposal = owed("need-reached-proposal", "trigger", "an event with no module yet", "a need reaches a proposal");

// APQC PCF 8.0, element 16384, name: "Define and manage process frameworks"
// APQC PCF 8.0, element 16384, definition: "Determining and organizing the structural composition of business processes. Design, establish, and administer the framework. Identify any cross-functional processes that are mandatory for achieving business excellence."
// Ours, printed from the slots below, name: "Define the classification of work the business does"
// Ours, printed from the slots below, definition: "Define the classification of work the business does, so that two people put the same work the business does in the same group. The groups are stated by the pcf record and the process framework record. Which group is part of which is stated by the pcf record. What puts a thing in a group is stated by the pcf record. Who relies on it is stated by the process record. It is changed only by the amendment to the process framework decision and the element retirement record. It starts when a need reaches a proposal, a person asks to retire an element or Improve processes finds an improvement that changes the framework. It reads the need, process, element retirement and improvement opportunities records. It is held to the shipped element modules, membership test and decision rights records. The capabilities agent performs it. It writes the element retirement and process records. It records the amendment to the process framework decision. It compiles process framework."
export const e13_1_2: Element = {
  id: "13.1.2", level: 3, parent: E13_1,
  pcf_id: 16384,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: ProcessFrameworkDocument, words: "work the business does" }, {
    groups: proposed([{ record: Pcf }, { record: ProcessFrameworkDocument }], TEMPLATE_DRAFT),
    order: proposed({ record: Pcf }, TEMPLATE_DRAFT),
    test: proposed({ record: Pcf }, TEMPLATE_DRAFT),
    used_by: proposed({ record: Process }, TEMPLATE_DRAFT),
    changed_by: proposed([{ decision: AmendmentDecision }, { record: ElementRetirement }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessFrameworkDocument, type: "compiled", place: "inside" },
    { record: ElementRetirement, type: "stored", place: "inside" },
    { record: AmendmentDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Need, place: "inside" },
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: ImprovementOpportunities, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ShippedElementModulesControl, source: E13 },
    { ref: MembershipTestControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: NeedReachedProposal },
    { kind: "request", ref: ElementRetirementRequested },
    { kind: "event", ref: FrameworkImprovementFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_7,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_2_4,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 16385, name: "Establish and maintain process framework"
// APQC PCF 8.0, element 16385, definition: "Defining and managing the framework that outlines the required business processes of the organization, key elements, and how they should interact. Institute strategy infrastructure and product, operations, and enterprise management."
// Ours, printed from the slots below, name: "Make each change to the list of processes the business performs"
// Ours, printed from the slots below, definition: "Make each change to the list of processes the business performs, so that the list of processes the business performs is altered on purpose, and what depended on the old way still works. What is altered is stated by the element retirement record and the amendment to the process framework decision. Why it is made is stated by the need record, the element retirement record and improvement opportunities, which activity 13.1.5.1 computes. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when a process is added or dropped. How it is undone is stated by nothing, because dropping a process is one way, and no record says how an added one is undone. It is approved only by the decision rights record. That it took hold is shown by the process framework record. It starts when a need reaches a proposal, a person asks to retire an element or Improve processes finds an improvement that changes the framework. It reads the need, process, element retirement and improvement opportunities records. It is held to the shipped element modules, membership test and decision rights records. The capabilities agent performs it. It writes the element retirement record. It records the amendment to the process framework decision. It compiles process framework."
export const e13_1_2_1: Element = {
  id: "13.1.2.1", level: 4, parent: E13_1_2,
  pcf_id: 16385,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ProcessFrameworkDocument, words: "the list of processes the business performs" }, {
    from_to: proposed([{ record: ElementRetirement }, { decision: AmendmentDecision }], TEMPLATE_DRAFT),
    reason: proposed([{ record: Need }, { record: ElementRetirement }, { computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }], TEMPLATE_DRAFT),
    touches: proposed({ record: Process }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a process is added or dropped" }, TEMPLATE_DRAFT),
    back: proposed({ none: "dropping a process is one way, and no record says how an added one is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ProcessFrameworkDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessFrameworkDocument, type: "compiled", place: "inside" },
    { record: ElementRetirement, type: "stored", place: "inside" },
    { record: AmendmentDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Need, place: "inside" },
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: ImprovementOpportunities, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ShippedElementModulesControl, source: E13_1_2 },
    { ref: MembershipTestControl, source: E13_1_2 },
    { ref: DecisionRights, source: E13_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16386, name: "Identify cross-functional processes"
// APQC PCF 8.0, element 16386, definition: "Recognizing the different functional areas working on the same project or goal."
// Ours, printed from the slots below, name: "Identify the process for work that several functions share"
// Ours, printed from the slots below, definition: "Identify the process for work that several functions share, so that work that several functions share comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the governance approach decision. What comes out is stated by the process record. Whether it goes right is seen from the process record and process governance review, which activity 13.1.1.4 computes. Who answers for it is stated by the process record. It starts when a need reaches a proposal, a person asks to retire an element or Improve processes finds an improvement that changes the framework. It reads the process record. It is held to the shipped element modules, membership test and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_2_2: Element = {
  id: "13.1.2.2", level: 4, parent: E13_1_2,
  pcf_id: 16386,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "work that several functions share" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed([{ record: Process }, { computed: ProcessGovernanceReviewComputation, from: E13_1_1_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
