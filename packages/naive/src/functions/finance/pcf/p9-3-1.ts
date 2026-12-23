// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_2_3, E9_2_4, E9_3, E9_3_1, E9_3_1_1, E9_3_1_4, E9_3_1_5, E9_3_2, E9_3_3, E9_3_4, E9_4_2, E9_6_1, E9_6_2, E9_7_2, E9_10_2 } from "./handles.ts";
import { E10_2_1, E10_4_3 } from "../../assets/pcf/handles.ts";
import { E7_5_4 } from "../../human-capital/pcf/handles.ts";
import { E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_2_4 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, PolicyTemplate, ProcessTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ApprovalLimitsRequest = owed("approval-limits", "request", "a request kind with no module yet", "approval limits");
const FinancialSystemsRequest = owed("financial-systems", "request", "a request kind with no module yet", "financial systems");
const ServiceLevelsRequest = owed("service-levels", "request", "a request kind with no module yet", "service levels");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AccountingBasisChanged = owed("accounting-basis-changed", "trigger", "an event with no module yet", "the business changes its accounting basis");
const BusinessPeopleChanged = owed("business-people-changed", "trigger", "an event with no module yet", "the business changes its people");
const BusinessSystemsChanged = owed("business-systems-changed", "trigger", "an event with no module yet", "the business changes its systems");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");

// APQC PCF 8.0, element 10747, name: "Manage financial policies and procedures"
// APQC PCF 8.0, element 10747, definition: "Creating procedures to perform general accounting and reporting. Follow the rules and regulations made for a particular process in the business. Publish accounting policies."
// Ours, printed from the slots below, name: "Keep up the policy on keeping the books and approving spending"
// Ours, printed from the slots below, definition: "Keep up the policy on keeping the books and approving spending, so that every case of keeping the books and approving spending is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the control test record and the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for keeping the books and approving spending, so that keeping the books and approving spending comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the constraints record, the obligation record, the connection record and the ledger account record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the journal entry record and the delegation record. Whether it goes right is seen from the control test record. Who answers for it is stated by the process record and the element owners record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems or the business changes its people. It reads the constraints, obligation, connection and ledger account records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record. It raises an approval limits request, a financial systems request and a service levels request."
export const e9_3_1: Element = {
  id: "9.3.1", level: 3, parent: E9_3,
  pcf_id: 10747,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "keeping the books and approving spending" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Policy, words: "keeping the books and approving spending" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Constraints }, { record: Obligation }, { record: Connection }, { record: LedgerAccount }], TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed([{ record: JournalEntry }, { record: Delegation }], TEMPLATE_DRAFT),
      watched: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
      owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: ApprovalLimitsRequest, type: "stored", place: "inside" },
    { record: FinancialSystemsRequest, type: "stored", place: "inside" },
    { record: ServiceLevelsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: AccountingBasisChanged },
    { kind: "event", ref: BusinessSystemsChanged },
    { kind: "event", ref: BusinessPeopleChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_3,"kind":"control"},{"to":E9_4_2,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E9_6_2,"kind":"control"},{"to":E9_7_2,"kind":"control"},{"to":E9_10_2,"kind":"control"},{"to":E7_5_4,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_2_4,"kind":"control"},{"to":E9_3_2,"kind":"control"},{"to":E9_3_4,"kind":"control"},{"to":E10_2_1,"kind":"control"},{"to":E10_4_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E4_2_4,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10815, name: "Negotiate service-level agreements"
// APQC PCF 8.0, element 10815, definition: "Agreeing upon terms and conditions. Negotiate an agreement between two or more parties, the customer and service providers. Specify scope, quality, and responsibilities."
// Ours, printed from the slots below, name: "Raise each request for a promised level of service from outside finance providers"
// Ours, printed from the slots below, definition: "Raise each request for a promised level of service from outside finance providers, so that whoever asks for a promised level of service from outside finance providers gets a fair answer in time. Who asks is stated by a service levels request that activity 9.3.1.1 raises. What is asked is stated by a service levels request that activity 9.3.1.1 raises. What entitles them to it is stated by nothing, because no record says what level of service the books need from a provider. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the service level record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems or the business changes its people. It reads the connection record. It is held to the decision rights and delegation records. The finance agent performs it. It raises a service levels request."
export const e9_3_1_1: Element = {
  id: "9.3.1.1", level: 4, parent: E9_3_1,
  pcf_id: 10815,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceLevel, words: "a promised level of service from outside finance providers" }, {
    asker: proposed({ request: ServiceLevelsRequest, raised_by: E9_3_1_1 }, TEMPLATE_DRAFT),
    asked: proposed({ request: ServiceLevelsRequest, raised_by: E9_3_1_1 }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says what level of service the books need from a provider" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceLevelsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Connection, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10816, name: "Establish accounting policies"
// APQC PCF 8.0, element 10816, definition: "Establishing policies and procedures to prepare financial statements, including methods, measurement systems, and procedures for providing disclosures."
// Ours, printed from the slots below, name: "Write the policy on recording and valuing every transaction"
// Ours, printed from the slots below, definition: "Write the policy on recording and valuing every transaction, so that every case of recording and valuing every transaction is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the control test record and the audit finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems or the business changes its people. It reads the constraints, obligation and ledger account records. It is held to the decision rights record. The finance agent performs it. It writes the policy record."
export const e9_3_1_2: Element = {
  id: "9.3.1.2", level: 4, parent: E9_3_1,
  pcf_id: 10816,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: JournalEntry, words: "recording and valuing every transaction" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20604, name: "Publish accounting policies"
// APQC PCF 8.0, element 20604, definition: "Creating a written copy of agreed-upon procedures for preparing financial statements, and making them available to the public."
// Ours, printed from the slots below, name: "Publish the communication about the accounting rules everyone must follow"
// Ours, printed from the slots below, definition: "Publish the communication about the accounting rules everyone must follow, so that the people the accounting rules everyone must follow matters to know what they need to know, in time to use it. Whom it is for is stated by the policy record. What it says is stated by the policy record. In whose name it is sent is stated by the policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the control test record. It goes out only once approved by the decision rights record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems or the business changes its people. It reads the policy record. It is held to the decision rights record. The founder performs it. It writes the policy record."
export const e9_3_1_3: Element = {
  id: "9.3.1.3", level: 4, parent: E9_3_1,
  pcf_id: 20604,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CommunicationTemplate, { of: Policy, words: "the accounting rules everyone must follow" }, {
    audience: proposed({ record: Policy }, TEMPLATE_DRAFT),
    message: proposed({ record: Policy }, TEMPLATE_DRAFT),
    sender: proposed({ record: Policy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10817, name: "Set and enforce approval limits"
// APQC PCF 8.0, element 10817, definition: "Implementing parameters for accounting. Apply set conditions for any approval process."
// Ours, printed from the slots below, name: "Raise each request for limits on what each person may approve"
// Ours, printed from the slots below, definition: "Raise each request for limits on what each person may approve, so that whoever asks for limits on what each person may approve gets a fair answer in time. Who asks is stated by an approval limits request that activity 9.3.1.4 raises. What is asked is stated by an approval limits request that activity 9.3.1.4 raises. What entitles them to it is stated by the policy record and the constraints record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the delegation record. It starts when the policy record is written. It reads the policy and constraints records. It is held to the decision rights and delegation records. The finance agent performs it. It raises an approval limits request."
export const e9_3_1_4: Element = {
  id: "9.3.1.4", level: 4, parent: E9_3_1,
  pcf_id: 10817,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Delegation, words: "limits on what each person may approve" }, {
    asker: proposed({ request: ApprovalLimitsRequest, raised_by: E9_3_1_4 }, TEMPLATE_DRAFT),
    asked: proposed({ request: ApprovalLimitsRequest, raised_by: E9_3_1_4 }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Policy }, { record: Constraints }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ApprovalLimitsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_3_1 },
    { ref: Delegation, source: E9_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10818, name: "Establish common financial systems"
// APQC PCF 8.0, element 10818, definition: "Establishing processes and procedures to exercise financial control and accountability. Record, verify, and report transactions that affect revenues, expenditures, assets, and liabilities."
// Ours, printed from the slots below, name: "Raise each request for shared accounting, billing and bank systems"
// Ours, printed from the slots below, definition: "Raise each request for shared accounting, billing and bank systems, so that whoever asks for shared accounting, billing and bank systems gets a fair answer in time. Who asks is stated by a financial systems request that activity 9.3.1.5 raises. What is asked is stated by a financial systems request that activity 9.3.1.5 raises. What entitles them to it is stated by the policy record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the connection record. It starts when the policy record is written. It reads the policy, connection and ledger account records. It is held to the decision rights and delegation records. The finance agent performs it. It raises a financial systems request."
export const e9_3_1_5: Element = {
  id: "9.3.1.5", level: 4, parent: E9_3_1,
  pcf_id: 10818,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Connection, words: "shared accounting, billing and bank systems" }, {
    asker: proposed({ request: FinancialSystemsRequest, raised_by: E9_3_1_5 }, TEMPLATE_DRAFT),
    asked: proposed({ request: FinancialSystemsRequest, raised_by: E9_3_1_5 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialSystemsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
