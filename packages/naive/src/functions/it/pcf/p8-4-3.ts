// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_4, E8_4_3, E8_4_3_2 } from "./handles.ts";
import { E13_6_4, E13_6_7, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { E7_2_5 } from "../../human-capital/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ControlTemplate, PolicyTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DataLifecycleConformanceComputation = owed("data-lifecycle-conformance", "computation", "a computation with no module yet");
const DataLifecycleConformance = owed("data-lifecycle-conformance", "record-type", "a derived record type with no module yet");
const SystemOfRecord = owed("system-of-record", "record-type", "the function views name it; its schema is not built");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ObligationAdded = owed("obligation-added", "trigger", "an event with no module yet", "an obligation is added");
const RecordTypeAdded = owed("record-type-added", "trigger", "an event with no module yet", "a record type is added");
const YearlyReviewDue = owed("yearly-review-due", "trigger", "a schedule with no module yet", "the yearly review falls due");

// APQC PCF 8.0, element 20776, name: "Define and execute business information lifecycle planning and control"
// APQC PCF 8.0, element 20776, definition: "Develop and implement strategies to plan and manage the flow of an information system's data from creation and initial storage to the time when it becomes obsolete and deleted."
// Ours, printed from the slots below, name: "Run the controls on the keeping and erasing of information"
// Ours, printed from the slots below, definition: "Run the controls on the keeping and erasing of information, so that a mistake or a fraud in the keeping and erasing of information is stopped, or seen soon after. The risk it holds down is stated by the obligation record. What it checks or limits is stated by the policy record. It is performed by the system of record. When it runs is stated by nothing, because no record says how often the keeping and erasing of records is checked. That it ran is shown by data lifecycle conformance, which activity 8.4.3.2 computes. What follows when it fails is stated by the corrective action record. It starts when an obligation is added, a record type is added or the yearly review falls due. It reads the obligation, policy, system of record and venture data model records. The IT agent performs it. It writes the policy record. It computes data lifecycle conformance."
export const e8_4_3: Element = {
  id: "8.4.3", level: 3, parent: E8_4,
  pcf_id: 20776,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Policy, words: "the keeping and erasing of information" }, {
    risk: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: Policy }, TEMPLATE_DRAFT),
    by: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often the keeping and erasing of records is checked" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataLifecycleConformance, type: "computed", place: "inside", by: DataLifecycleConformanceComputation },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: RecordTypeAdded },
    { kind: "schedule", ref: YearlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_4,"kind":"control"},{"to":E7_2_5,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E13_8_4,"kind":"control"},{"to":E2_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20777, name: "Define and maintain enterprise information policies, standards, and procedures"
// APQC PCF 8.0, element 20777, definition: "Outlining and establishing policies for information and setting information standards and procedures. Establish policies to regulate the creation, use, storage, access, communication, and dissemination of information."
// Ours, printed from the slots below, name: "Write the policy on how long and where information is kept"
// Ours, printed from the slots below, definition: "Write the policy on how long and where information is kept, so that every case of how long and where information is kept is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from data lifecycle conformance, which activity 8.4.3.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for creating, sharing and storing information, so that creating, sharing and storing information comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the process record. Whether it goes right is seen from data lifecycle conformance, which activity 8.4.3.2 computes. Who answers for it is stated by the process record. It starts when an obligation is added, a record type is added or the yearly review falls due. It reads the obligation, policy, venture data model and system of record records. The IT agent performs it. It writes the policy record."
export const e8_4_3_1: Element = {
  id: "8.4.3.1", level: 4, parent: E8_4_3,
  pcf_id: 20777,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "how long and where information is kept" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Process, words: "creating, sharing and storing information" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed({ record: Process }, TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: Process }, TEMPLATE_DRAFT),
      watched: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to regulate the creation , use , storage , access , communication , and dissemination of information", DEFINITION_CUE, 0.84),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20778, name: "Implement and execute data administration responsibilities"
// APQC PCF 8.0, element 20778, definition: "Implementing and executing strategies for processes and technologies that support the collection, managing, and storing of data."
// Ours, printed from the slots below, name: "Run the process for storing records and erasing them on time"
// Ours, printed from the slots below, definition: "Run the process for storing records and erasing them on time, so that storing records and erasing them on time comes out the same way each time, whoever does the work. What starts it is stated by the policy record. What it takes in is stated by the system of record and the venture data model record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the obligation record. What comes out is stated by data lifecycle conformance, which activity 8.4.3.2 computes. Whether it goes right is seen from data lifecycle conformance, which activity 8.4.3.2 computes. Who answers for it is stated by the system of record. It starts when the policy record is written. It reads the policy, system of record and venture data model records. The IT agent performs it. It computes data lifecycle conformance."
export const e8_4_3_2: Element = {
  id: "8.4.3.2", level: 4, parent: E8_4_3,
  pcf_id: 20778,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SystemOfRecord, words: "storing records and erasing them on time" }, {
    start: proposed({ record: Policy }, TEMPLATE_DRAFT),
    uses: proposed([{ record: SystemOfRecord }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    owner: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataLifecycleConformance, type: "computed", place: "inside", by: DataLifecycleConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
