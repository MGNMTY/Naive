// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_3_2_8, E9_3_4, E9_7, E9_7_2_1, E9_7_4, E9_7_4_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { FinancialPosition, LedgerAccountTemplate, PolicyTemplate, RelationshipTemplate, ReportTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Exit } from "../../../records/types/exit.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { FundTerms } from "../../../records/types/fund-terms.record.ts";
import { FundThesis } from "../../../records/types/fund-thesis.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const IssuerExposureComputation = owed("issuer-exposure", "computation", "a computation with no module yet");
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const InvestmentPolicyControl = owed("investment-policy", "control", "a rule the function views name, with no module yet", "investment policy");
const CashTimingDecision = owed("cash-timing", "decision", "a decision kind with no module yet", "timing of payments");
const FundingStrategyDecision = owed("funding-strategy", "decision", "a decision kind with no module yet", "funding strategy");
const DebtAndInvestmentReportDocument = owed("debt-and-investment-report", "document-kind", "a document kind with no module yet", "debt and investment report");
const IssuerExposure = owed("issuer-exposure", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CommitRelationshipRequest = owed("commit-relationship", "request", "a request kind with no module yet", "commit a relationship with an investor, lender or intermediary");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FinancialInstrumentSigned = owed("financial-instrument-signed", "trigger", "an event with no module yet", "a financial instrument is signed");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const RaiseOpened = owed("raise-opened", "trigger", "an event with no module yet", "a raise opens");
const RestructuringDecided = owed("restructuring-decided", "trigger", "an event with no module yet", "a restructuring decision is made in Strategy");

// APQC PCF 8.0, element 10761, name: "Manage debt and investment"
// APQC PCF 8.0, element 10761, definition: "Taking care of the organization's financial position. Manage its loans or debts from different sources and investments. Leverage the most profitable options to balance the financial position in the market."
// Ours, printed from the slots below, name: "Manage the financial position in what the business borrows, invests and raises from investors"
// Ours, printed from the slots below, definition: "Manage the financial position in what the business borrows, invests and raises from investors, so that the business can pay what it owes, and is not surprised by a move in what the business borrows, invests and raises from investors. How much is held or owed is stated by the financial instrument record and the ownership record. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record and the ownership record. What could change its worth is stated by the risk record and issuer exposure, which activity 9.7.4.4 computes. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the raise record and the financial instrument record. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the money summary, forecast, financial instrument, ownership, raise, relationship, goal, exit, people, risk and obligation records. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It writes the financial instrument, ownership, raise, fund thesis, fund terms, policy and journal entry records. It raises a request to commit a relationship with an investor, lender or intermediary. It computes issuer exposure. It compiles debt and investment report."
export const e9_7_4: Element = {
  id: "9.7.4", level: 3, parent: E9_7,
  pcf_id: 10761,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FinancialPosition, { of: FinancialInstrument, words: "what the business borrows, invests and raises from investors" }, {
    amount: proposed([{ record: FinancialInstrument }, { record: Ownership }], TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed([{ record: FinancialInstrument }, { record: Ownership }], TEMPLATE_DRAFT),
    moves: proposed([{ record: Risk }, { computed: IssuerExposureComputation, from: E9_7_4_4 }], TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Raise }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Ownership, type: "stored", place: "inside" },
    { record: Raise, type: "stored", place: "inside" },
    { record: FundThesis, type: "stored", place: "inside" },
    { record: FundTerms, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: IssuerExposure, type: "computed", place: "inside", by: IssuerExposureComputation },
    { record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" },
    { record: CommitRelationshipRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Raise, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Exit, place: "inside" },
    { record: People, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: FounderAgreement, source: BUSINESS },
    { ref: InvestmentPolicyControl, source: E9 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: RaiseOpened },
    { kind: "event", ref: FinancialInstrumentSigned },
    { kind: "event", ref: RestructuringDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 14079, name: "Establish investment policy"
// APQC PCF 8.0, element 14079, definition: "Developing and instituting principles that the organization ill use in making investments."
// Ours, printed from the slots below, name: "Set the policy on what the business may invest in and how much it may risk"
// Ours, printed from the slots below, definition: "Set the policy on what the business may invest in and how much it may risk, so that every case of what the business may invest in and how much it may risk is decided the same way, without asking each time. The rules are stated by the policy record and the fund thesis record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from issuer exposure, which activity 9.7.4.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the goal, risk and money summary records. It is held to the decision rights record. The finance agent performs it. It writes the policy and fund thesis records."
export const e9_7_4_1: Element = {
  id: "9.7.4.1", level: 4, parent: E9_7_4,
  pcf_id: 14079,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: FinancialInstrument, words: "what the business may invest in and how much it may risk" }, {
    rules: proposed([{ record: Policy }, { record: FundThesis }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: IssuerExposureComputation, from: E9_7_4_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: FundThesis, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Risk, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10908, name: "Manage financial intermediary relationships"
// APQC PCF 8.0, element 10908, definition: "Maintaining smooth relations with financial investment banks that help availing loans and services."
// Ours, printed from the slots below, name: "Build the relationship with each lender or broker"
// Ours, printed from the slots below, definition: "Build the relationship with each lender or broker, so that each lender or broker and the business both keep getting what they stay for. The other side is stated by the relationship record. What the business gets from it is stated by the financial instrument record and the raise record. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the relationship and raise records. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It raises a request to commit a relationship with an investor, lender or intermediary."
export const e9_7_4_2: Element = {
  id: "9.7.4.2", level: 4, parent: E9_7_4,
  pcf_id: 10908,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "each lender or broker" }, {
    party: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gives: proposed([{ record: FinancialInstrument }, { record: Raise }], TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommitRelationshipRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Raise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10909, name: "Manage liquidity"
// APQC PCF 8.0, element 10909, definition: "Managing and maintaining enough liquidity in form of cash and cash equivalents in the business to meet urgent and timely requirements"
// Ours, printed from the slots below, name: "Watch the financial position in cash kept ready for a sudden need"
// Ours, printed from the slots below, definition: "Watch the financial position in cash kept ready for a sudden need, so that the business can pay what it owes, and is not surprised by a move in cash kept ready for a sudden need. How much is held or owed is stated by money summary, which activity 9.7.2.1 computes. When it falls due is stated by the forecast record. With whom is stated by the money account record. What could change its worth is stated by the forecast record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the timing of payments decision. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the money summary and forecast records. It is held to the investment policy record. The finance agent performs it. It compiles debt and investment report."
export const e9_7_4_3: Element = {
  id: "9.7.4.3", level: 4, parent: E9_7_4,
  pcf_id: 10909,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: MoneySummary, words: "cash kept ready for a sudden need" }, {
    amount: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
    date: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    with: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    moves: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: CashTimingDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InvestmentPolicyControl, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet urgent", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10910, name: "Manage issuer exposure"
// APQC PCF 8.0, element 10910, definition: "Managing the exposure incurred by the issuer for providing credit to the borrower."
// Ours, printed from the slots below, name: "Measure the financial position in money placed with any one borrower"
// Ours, printed from the slots below, definition: "Measure the financial position in money placed with any one borrower, so that the business can pay what it owes, and is not surprised by a move in money placed with any one borrower. How much is held or owed is stated by issuer exposure, which activity 9.7.4.4 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by nothing, because this step works out how much is at stake and names nothing that lowers it. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the financial instrument, relationship and risk records. It is held to the investment policy record. The finance agent performs it. It computes issuer exposure."
export const e9_7_4_4: Element = {
  id: "9.7.4.4", level: 4, parent: E9_7_4,
  pcf_id: 10910,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: IssuerExposure, words: "money placed with any one borrower" }, {
    amount: proposed({ computed: IssuerExposureComputation, from: E9_7_4_4 }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed({ record: Risk }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ none: "this step works out how much is at stake and names nothing that lowers it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IssuerExposure, type: "computed", place: "inside", by: IssuerExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InvestmentPolicyControl, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10911, name: "Process and oversee debt and investment transactions"
// APQC PCF 8.0, element 10911, definition: "Tracking loans taken and money invested in different options. Arrange and supervise loans from banks and individuals and investments in different available and profitable options."
// Ours, printed from the slots below, name: "Make each transaction for a loan, an investment or a sale of shares"
// Ours, printed from the slots below, definition: "Make each transaction for a loan, an investment or a sale of shares, so that the money for a loan, an investment or a sale of shares moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the financial instrument record, the raise record and the ownership record. How much is stated by the financial instrument record, the raise record and the ownership record. What entitles it is stated by the contract record and the financial instrument record. When it is due, and when it moved, is stated by the financial instrument record and the raise record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the fund thesis record is written. It reads the raise, relationship, ownership, forecast, goal, exit, obligation and fund thesis records. It is held to the decision rights, founder agreement and investment policy records. The founder performs it. It writes the financial instrument, raise and fund terms records."
export const e9_7_4_5: Element = {
  id: "9.7.4.5", level: 4, parent: E9_7_4,
  pcf_id: 10911,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: FinancialInstrument, words: "a loan, an investment or a sale of shares" }, {
    parties: proposed([{ record: FinancialInstrument }, { record: Raise }, { record: Ownership }], TEMPLATE_DRAFT),
    amount: proposed([{ record: FinancialInstrument }, { record: Raise }, { record: Ownership }], TEMPLATE_DRAFT),
    reason: proposed([{ record: Contract }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    date: proposed([{ record: FinancialInstrument }, { record: Raise }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Raise, type: "stored", place: "inside" },
    { record: FundTerms, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Raise, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Exit, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: FundThesis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_7_4 },
    { ref: FounderAgreement, source: E9_7_4 },
    { ref: InvestmentPolicyControl, source: E9_7_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10912, name: "Process and oversee foreign currency transactions"
// APQC PCF 8.0, element 10912, definition: "Arranging and supervising foreign exchange rate changes to avoid loss on foreign-currency transactions."
// Ours, printed from the slots below, name: "Post to the accounts for loans and investments held in a foreign currency"
// Ours, printed from the slots below, definition: "Post to the accounts for loans and investments held in a foreign currency, so that what came in and went out for loans and investments held in a foreign currency can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the financial instrument record and the exchange rate record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the financial instrument record is written. It reads the financial instrument record. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It writes the journal entry record."
export const e9_7_4_6: Element = {
  id: "9.7.4.6", level: 4, parent: E9_7_4,
  pcf_id: 10912,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FinancialInstrument, words: "loans and investments held in a foreign currency" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FinancialInstrument, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to avoid loss on foreign - currency transactions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10913, name: "Produce debt and investment accounting transaction reports"
// APQC PCF 8.0, element 10913, definition: "Creating transactions report of loans and investments. Prepare and maintain records of loans and investment transactions."
// Ours, printed from the slots below, name: "Write the report on the business's borrowing, investments and ownership"
// Ours, printed from the slots below, definition: "Write the report on the business's borrowing, investments and ownership, so that its readers know how the business's borrowing, investments and ownership stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the funding strategy decision. The period it covers is stated by the debt and investment report record. What it says is stated by the debt and investment report record and the ownership record. Its figures come from the financial instrument record, the ownership record, the raise record and issuer exposure, which activity 9.7.4.4 computes. When it is due is stated by nothing, because no record sets when this report is due. Who stands behind it is stated by the artifact record. It starts when the financial instrument record is written, the raise record is written or the issuer exposure record is written. It reads the financial instrument, ownership, raise, people and issuer exposure records. It is held to the founder agreement record. The finance agent performs it. It writes the journal entry and ownership records. It compiles debt and investment report."
export const e9_7_4_7: Element = {
  id: "9.7.4.7", level: 4, parent: E9_7_4,
  pcf_id: 10913,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: FinancialInstrument, words: "the business's borrowing, investments and ownership" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ decision: FundingStrategyDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: DebtAndInvestmentReportDocument }, TEMPLATE_DRAFT),
    content: proposed([{ record: DebtAndInvestmentReportDocument }, { record: Ownership }], TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialInstrument }, { record: Ownership }, { record: Raise }, { computed: IssuerExposureComputation, from: E9_7_4_4 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when this report is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Ownership, type: "stored", place: "inside" },
    { record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Raise, place: "inside" },
    { record: People, place: "inside" },
    { record: IssuerExposure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: FounderAgreement, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14210, name: "Process and oversee interest rate transactions"
// APQC PCF 8.0, element 14210, definition: "Supervising the interest paid or received by the organization. Arrange and supervise interest rate swap transactions to manage exposure to fluctuations in interest rates. Or attain a marginally lower rate of interest than could be gained through a swap."
// Ours, printed from the slots below, name: "Post to the accounts for interest the business pays and earns"
// Ours, printed from the slots below, definition: "Post to the accounts for interest the business pays and earns, so that what came in and went out for interest the business pays and earns can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the financial instrument record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the financial instrument record is written. It reads the financial instrument record. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It writes the journal entry record."
export const e9_7_4_8: Element = {
  id: "9.7.4.8", level: 4, parent: E9_7_4,
  pcf_id: 14210,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FinancialInstrument, words: "interest the business pays and earns" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FinancialInstrument, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage exposure to fluctuations in interest rates", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
