// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5, E7_5_2, E7_5_2_1, E7_5_2_4, E7_7_1 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ControlTemplate, ProcessTemplate, ProgramTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BenefitReconciliationComputation = owed("benefit-reconciliation", "computation", "a computation with no module yet");
const BenefitEnrollment = owed("benefit-enrollment", "record-type", "the function views name it; its schema is not built");
const BenefitReconciliation = owed("benefit-reconciliation", "record-type", "a derived record type with no module yet");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const PayBenefitsRequest = owed("pay-benefits", "request", "a request kind with no module yet", "pay benefits");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EnrollmentWindowOpened = owed("enrollment-window-opened", "trigger", "a schedule with no module yet", "the benefits enrollment window opens");
const LifeEventHappened = owed("life-event-happened", "trigger", "an event with no module yet", "a person has a life event");
const PersonJoined = owed("person-joined", "trigger", "an event with no module yet", "a person joins");

// APQC PCF 8.0, element 10495, name: "Manage and administer benefits"
// APQC PCF 8.0, element 10495, definition: "Managing and ensuring benefits enrollment by the employees. Process any benefit claims made by the employees. Balance the estimated amount and entitled amount of benefits."
// Ours, printed from the slots below, name: "Manage the process for giving employees their benefits"
// Ours, printed from the slots below, definition: "Manage the process for giving employees their benefits, so that giving employees their benefits comes out the same way each time, whoever does the work. What starts it is stated by the people record. What it takes in is stated by the compensation plan record and the people record. The steps are stated by nothing, because the steps for giving employees their benefits are not written down yet. The rules it is held to are stated by the compensation plan record. What comes out is stated by the benefit enrollment record and a request to pay benefits that activity 7.5.2.1 raises. Whether it goes right is seen from benefit reconciliation, which activity 7.5.2.4 computes. Who answers for it is stated by nothing, because no record says who answers for giving employees their benefits. It starts when a person joins, a person has a life event or the benefits enrollment window opens. It reads the compensation plan, people, connection and money summary records. It is held to the decision rights record. The human capital agent performs it. It writes the benefit enrollment record. It raises a request to pay benefits. It computes benefit reconciliation."
export const e7_5_2: Element = {
  id: "7.5.2", level: 3, parent: E7_5,
  pcf_id: 10495,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: BenefitEnrollment, words: "giving employees their benefits" }, {
    start: proposed({ record: People }, TEMPLATE_DRAFT),
    uses: proposed([{ record: CompensationPlan }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for giving employees their benefits are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    result: proposed([{ record: BenefitEnrollment }, { request: PayBenefitsRequest, raised_by: E7_5_2_1 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who answers for giving employees their benefits" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BenefitEnrollment, type: "stored", place: "inside" },
    { record: BenefitReconciliation, type: "computed", place: "inside", by: BenefitReconciliationComputation },
    { record: PayBenefitsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: LifeEventHappened },
    { kind: "schedule", ref: EnrollmentWindowOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10504, name: "Deliver employee benefits program"
// APQC PCF 8.0, element 10504, definition: "Implementing the programs that specify employee benefits, other than salary provided, such as those concerning medical care, death, and disability."
// Ours, printed from the slots below, name: "Deliver the program for employee benefits such as health and disability cover"
// Ours, printed from the slots below, definition: "Deliver the program for employee benefits such as health and disability cover, so that the separate work on employee benefits such as health and disability cover adds up to one lasting benefit. The benefit it serves is stated by the compensation plan record. The work it holds together is stated by the connection record and a request to pay benefits that activity 7.5.2.1 raises. Who takes part is stated by the benefit enrollment record. The rules it runs by are stated by the compensation plan record. The money it may use is stated by the compensation plan record. Whether the benefit comes is seen from benefit reconciliation, which activity 7.5.2.4 computes. It is changed or ended only by the decision rights record. It starts when a person joins, a person has a life event or the benefits enrollment window opens. It reads the compensation plan, benefit enrollment and connection records. It is held to the decision rights record. The human capital agent performs it. It raises a request to pay benefits."
export const e7_5_2_1: Element = {
  id: "7.5.2.1", level: 4, parent: E7_5_2,
  pcf_id: 10504,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: CompensationPlan, words: "employee benefits such as health and disability cover" }, {
    benefit: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    work: proposed([{ record: Connection }, { request: PayBenefitsRequest, raised_by: E7_5_2_1 }], TEMPLATE_DRAFT),
    members: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayBenefitsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: BenefitEnrollment, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10505, name: "Administer benefit enrollment"
// APQC PCF 8.0, element 10505, definition: "Handling the employee enrollment for obtaining benefits. Manage employee enrollment and eligibility, including work and life status/event changes. Encourage employees to enroll for benefits."
// Ours, printed from the slots below, name: "Handle each request for a place in a benefit"
// Ours, printed from the slots below, definition: "Handle each request for a place in a benefit, so that whoever asks for a place in a benefit gets a fair answer in time. Who asks is stated by the benefit enrollment record. What is asked is stated by the benefit enrollment record. What entitles them to it is stated by the compensation plan record and the people record. Who may answer it is stated by the connection record. By when it is answered is stated by nothing, because no record says by when an employee is enrolled. The answer, and why, is stated by the benefit enrollment record. It starts when a person joins, a person has a life event or the benefits enrollment window opens. It reads the compensation plan, people and connection records. It is held to the decision rights record. The human capital agent performs it. It writes the benefit enrollment record."
export const e7_5_2_2: Element = {
  id: "7.5.2.2", level: 4, parent: E7_5_2,
  pcf_id: 10505,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: BenefitEnrollment, words: "a place in a benefit" }, {
    asker: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    asked: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: CompensationPlan }, { record: People }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when an employee is enrolled" }, TEMPLATE_DRAFT),
    answer: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenefitEnrollment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enroll for benefits", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10506, name: "Process benefits claims"
// APQC PCF 8.0, element 10506, definition: "Processing any formal requests or demands made by the employees claiming that they have earned some benefits. Includes escalation to management."
// Ours, printed from the slots below, name: "Process each request for a benefit an employee has earned"
// Ours, printed from the slots below, definition: "Process each request for a benefit an employee has earned, so that whoever asks for a benefit an employee has earned gets a fair answer in time. Who asks is stated by the benefit enrollment record. What is asked is stated by nothing, because the claim itself stays with the benefits provider. What entitles them to it is stated by the benefit enrollment record. Who may answer it is stated by the connection record. By when it is answered is stated by nothing, because the date for an answer stays with the benefits provider. The answer, and why, is stated by nothing, because the answer stays with the benefits provider. It starts when the benefit enrollment record is written. It reads the benefit enrollment and connection records. It is held to the decision rights record. The human capital agent performs it."
export const e7_5_2_3: Element = {
  id: "7.5.2.3", level: 4, parent: E7_5_2,
  pcf_id: 10506,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("process", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: BenefitEnrollment, words: "a benefit an employee has earned" }, {
    asker: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    asked: proposed({ none: "the claim itself stays with the benefits provider" }, TEMPLATE_DRAFT),
    entitled: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the date for an answer stays with the benefits provider" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the answer stays with the benefits provider" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("claims stay with the provider, so the design makes nothing here"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: BenefitEnrollment, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10507, name: "Perform benefit reconciliation"
// APQC PCF 8.0, element 10507, definition: "Carrying out reconciliation of benefits delivered to employees. Compare the estimated benefit requirement made by the employee and the actual amount of benefits the employee is entitled to receive."
// Ours, printed from the slots below, name: "Run the controls on what is paid for benefits"
// Ours, printed from the slots below, definition: "Run the controls on what is paid for benefits, so that a mistake or a fraud in what is paid for benefits is stopped, or seen soon after. The risk it holds down is stated by nothing, because no record names the risk of paying for the wrong benefits. What it checks or limits is stated by the benefit enrollment record and the money summary record. It is performed by benefit reconciliation, which activity 7.5.2.4 computes. When it runs is stated by nothing, because no record says how often the check on benefits runs. That it ran is shown by benefit reconciliation, which activity 7.5.2.4 computes. What follows when it fails is stated by nothing, because no record says what follows when the check on benefits is missed. It starts when the benefit enrollment record is written. It reads the benefit enrollment and money summary records. It is held to the decision rights record. The human capital agent performs it. It computes benefit reconciliation."
export const e7_5_2_4: Element = {
  id: "7.5.2.4", level: 4, parent: E7_5_2,
  pcf_id: 10507,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: BenefitReconciliation, words: "what is paid for benefits" }, {
    risk: proposed({ none: "no record names the risk of paying for the wrong benefits" }, TEMPLATE_DRAFT),
    check: proposed([{ record: BenefitEnrollment }, { record: MoneySummary }], TEMPLATE_DRAFT),
    by: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often the check on benefits runs" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    failed: proposed({ none: "no record says what follows when the check on benefits is missed" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenefitReconciliation, type: "computed", place: "inside", by: BenefitReconciliationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BenefitEnrollment, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
