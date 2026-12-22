// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_3_2, E9_3_4, E9_6, E9_6_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AccessRight, DecisionTemplate, LedgerAccountTemplate, OrderTemplate, PolicyTemplate, ProgramTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../records/types/expense-claim.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CardPolicyControl = owed("card-policy", "control", "a rule the function views name, with no module yet", "card policy");
const CardRequestDecision = owed("card-request", "decision", "a decision kind with no module yet", "card request");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CardRequested = owed("card-requested", "trigger", "a request with no module yet", "a person asks for a card");
const CardStatementClosed = owed("card-statement-closed", "trigger", "a schedule with no module yet", "a card statement closes");

// APQC PCF 8.0, element 20929, name: "Manage corporate credit cards"
// APQC PCF 8.0, element 20929, definition: "Handling and authoring credit cards to business entities or for corporate purchases."
// Ours, printed from the slots below, name: "Run the program for company cards"
// Ours, printed from the slots below, definition: "Run the program for company cards, so that the separate work on company cards adds up to one lasting benefit. The benefit it serves is stated by the policy record. The work it holds together is stated by the process record. Who takes part is stated by the card request decision and the financial instrument record. The rules it runs by are stated by the policy record. The money it may use is stated by the spend register record. Whether the benefit comes is seen from the expense claim record. It is changed or ended only by the decision rights record. It starts when a person asks for a card or a card statement closes. It reads the people, connection, spend register and money account records. It is held to the card policy, delegation and decision rights records. The finance agent performs it. It writes the financial instrument, money account, expense claim and policy records. It records the card request decision."
export const e9_6_3: Element = {
  id: "9.6.3", level: 3, parent: E9_6,
  pcf_id: 20929,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: FinancialInstrument, words: "company cards" }, {
    benefit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    work: proposed({ record: Process }, TEMPLATE_DRAFT),
    members: proposed([{ decision: CardRequestDecision }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    progress: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: ExpenseClaim, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CardRequestDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CardPolicyControl, source: E9 },
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CardRequested },
    { kind: "schedule", ref: CardStatementClosed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20930, name: "Establish corporate credit card policies and approval limits"
// APQC PCF 8.0, element 20930, definition: "Developing procedures for using company credit cards. Set or approve credit limits."
// Ours, printed from the slots below, name: "Set the policy on who may hold a company card and how much it may spend"
// Ours, printed from the slots below, definition: "Set the policy on who may hold a company card and how much it may spend, so that every case of who may hold a company card and how much it may spend is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the expense claim record and the spend register record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a person asks for a card or a card statement closes. It reads the people and spend register records. It is held to the delegation record. The finance agent performs it. It writes the policy record."
export const e9_6_3_1: Element = {
  id: "9.6.3.1", level: 4, parent: E9_6_3,
  pcf_id: 20930,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: FinancialInstrument, words: "who may hold a company card and how much it may spend" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: ExpenseClaim }, { record: SpendRegister }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E9_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20931, name: "Process corporate credit card requests"
// APQC PCF 8.0, element 20931, definition: "Handling applications credit card applications for business expenses."
// Ours, printed from the slots below, name: "Answer each request for a company card"
// Ours, printed from the slots below, definition: "Answer each request for a company card, so that whoever asks for a company card gets a fair answer in time. Who asks is stated by the card request decision. What is asked is stated by the card request decision. What entitles them to it is stated by the policy record. Who may answer it is stated by the decision rights record and the delegation record. By when it is answered is stated by nothing, because no record sets how soon a card request is answered. The answer, and why, is stated by the card request decision. It starts when a person asks for a card or a card statement closes. It reads the people and spend register records. It is held to the card policy, delegation and decision rights records. The founder performs it. It records the card request decision."
export const e9_6_3_2: Element = {
  id: "9.6.3.2", level: 4, parent: E9_6_3,
  pcf_id: 20931,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FinancialInstrument, words: "a company card" }, {
    asker: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    asked: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answered_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets how soon a card request is answered" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CardRequestDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: Delegation, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20932, name: "Order corporate credit cards"
// APQC PCF 8.0, element 20932, definition: "Obtaining credit cards for business-related expenses."
// Ours, printed from the slots below, name: "Place each order for approved company cards"
// Ours, printed from the slots below, definition: "Place each order for approved company cards, so that what was ordered of approved company cards arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the financial instrument record. What is ordered, and how much, is stated by the card request decision and the financial instrument record. What it costs is stated by the spend register record. Where and by when it arrives is stated by nothing, because no record says where or when a card arrives. Its progress is stated by the financial instrument record. What happens when it is late, wrong or sent back is stated by nothing, because no record says what happens when a card does not arrive. It starts when the card request decision is taken. It reads the card request, people, connection and money account records. It is held to the card policy and decision rights records. The founder performs it. It writes the financial instrument and money account records."
export const e9_6_3_3: Element = {
  id: "9.6.3.3", level: 4, parent: E9_6_3,
  pcf_id: 20932,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: FinancialInstrument, words: "approved company cards" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    items: proposed([{ decision: CardRequestDecision }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    price: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    delivery: proposed({ none: "no record says where or when a card arrives" }, TEMPLATE_DRAFT),
    state: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when a card does not arrive" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CardRequestDecision, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20933, name: "Manage corporate credit card accounts"
// APQC PCF 8.0, element 20933, definition: "Handling credit card accounts of business customers."
// Ours, printed from the slots below, name: "Keep the accounts for what was bought on company cards"
// Ours, printed from the slots below, definition: "Keep the accounts for what was bought on company cards, so that what came in and went out for what was bought on company cards can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record and the money account record. What is posted to it is stated by the expense claim record. What it stands at is nothing, because no computation yet gives what is owed on one card. It is agreed with the money account record. When it is closed is stated by nothing, because no record says when a card statement is closed. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the money account record is written. It reads the connection, money account, people and spend register records. It is held to the card policy record. The finance agent performs it. It writes the expense claim record."
export const e9_6_3_4: Element = {
  id: "9.6.3.4", level: 4, parent: E9_6_3,
  pcf_id: 20933,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "what was bought on company cards" }, {
    holds: proposed([{ record: LedgerAccount }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    entries: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    balance: proposed({ none: "no computation yet gives what is owed on one card" }, TEMPLATE_DRAFT),
    proof: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a card statement is closed" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: People, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CardPolicyControl, source: E9_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20934, name: "Approve/Change credit limits"
// APQC PCF 8.0, element 20934, definition: "Authorizing changes to the available credit advances."
// Ours, printed from the slots below, name: "Make the decision about raising or lowering what one company card may spend"
// Ours, printed from the slots below, definition: "Make the decision about raising or lowering what one company card may spend, so that the choice about raising or lowering what one company card may spend is made once, by the one who may make it, for reasons that can be read later. The question is stated by the financial instrument record. What could be chosen is stated by the policy record. The options are judged by the policy record. What is known about each option is stated by the expense claim record and the people record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the financial instrument record. It starts when the expense claim record is written. It reads the financial instrument, people and expense claim records. It is held to the card policy and delegation records. The founder performs it. It writes the financial instrument record."
export const e9_6_3_5: Element = {
  id: "9.6.3.5", level: 4, parent: E9_6_3,
  pcf_id: 20934,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: FinancialInstrument, words: "raising or lowering what one company card may spend" }, {
    question: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    options: proposed({ record: Policy }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ExpenseClaim }, { record: People }], TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: People, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: Delegation, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20935, name: "Cancel/Deactivate credit card"
// APQC PCF 8.0, element 20935, definition: "Blocking an existing credit card to disable all future transactions."
// Ours, printed from the slots below, name: "Withdraw the access rights to a company card"
// Ours, printed from the slots below, definition: "Withdraw the access rights to a company card, so that only those who need a company card can reach it, and only while they need it. Who holds it is stated by the card request decision. What they may do is stated by the financial instrument record and the policy record. What they need it for is stated by the card request decision. They prove who they are by nothing, because the business stores no card number, so no record shows who is using a card. It is granted only by the decision rights record. When it ends is stated by the financial instrument record. It starts when a person asks for a card or a card statement closes. It reads the financial instrument and money account records. It is held to the card policy and decision rights records. The founder performs it. It writes the financial instrument and money account records."
export const e9_6_3_6: Element = {
  id: "9.6.3.6", level: 4, parent: E9_6_3,
  pcf_id: 20935,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("withdraw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AccessRight, { of: FinancialInstrument, words: "a company card" }, {
    who: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    may: proposed([{ record: FinancialInstrument }, { record: Policy }], TEMPLATE_DRAFT),
    because: proposed({ decision: CardRequestDecision }, TEMPLATE_DRAFT),
    proved: proposed({ none: "the business stores no card number, so no record shows who is using a card" }, TEMPLATE_DRAFT),
    granted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    ends: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CardPolicyControl, source: E9_6_3 },
    { ref: DecisionRights, source: E9_6_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to disable all future transactions", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
