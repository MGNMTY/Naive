import { BUSINESS } from "../../../../core/element-id.ts";
import { E9, E9_3_4, E9_7, E9_7_4_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { FinancialPosition } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { DebtAndInvestmentReportDocument, FinanceAgent, IntakeFinished, InvestmentPolicyControl, IssuerExposure, IssuerExposureComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { CreditReview } from "../../../../records/types/credit-review.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../../records/types/exit.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { FounderAgreement } from "../../../../records/types/founder-agreement.record.ts";
import { FundTerms } from "../../../../records/types/fund-terms.record.ts";
import { FundThesis } from "../../../../records/types/fund-thesis.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Investor } from "../../../../records/types/investor.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MarketRate } from "../../../../records/types/market-rate.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Raise } from "../../../../records/types/raise.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RaiseOpened = owed("raise-opened", "trigger", "an event with no module yet", "a raise opens");
const FinancialInstrumentSigned = owed("financial-instrument-signed", "trigger", "an event with no module yet", "a financial instrument is signed");
const RestructuringDecided = owed("restructuring-decided", "trigger", "an event with no module yet", "a restructuring decision is made in Strategy");

// APQC PCF 8.0, element 10761, name: "Manage debt and investment"
// APQC PCF 8.0, element 10761, definition: "Taking care of the organization's financial position. Manage its loans or debts from different sources and investments. Leverage the most profitable options to balance the financial position in the market."
// Ours, printed from the slots below, name: "Manage the financial position in what the business borrows, invests and raises from investors"
// Ours, printed from the slots below, definition: "Manage the financial position in what the business borrows, invests and raises from investors, so that the business can pay what it owes, and is not surprised by a move in what the business borrows, invests and raises from investors. How much is held or owed is stated by the financial instrument record and the ownership record. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record and the ownership record. What could change its worth is stated by the risk record and issuer exposure, which activity 9.7.4.4 computes. The limit it stays within is stated by the policy record. What is done to hold it there is stated by the raise record and the financial instrument record. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the money summary, forecast, financial instrument, ownership, raise, relationship, party, partner, investor, journal entry, policy exception, goal, exit, people, risk and obligation records. It is held to the decision rights, founder agreement and investment policy records. The finance agent performs it. It writes the financial instrument, ownership, raise, fund thesis, fund terms, policy, journal entry, decision record, request, credit review and market rate records. It computes issuer exposure. It compiles debt and investment report."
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
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: CreditReview, type: "stored", place: "inside" },
    { record: MarketRate, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Raise, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Party, place: "inside" },
    { record: Partner, place: "inside" },
    { record: Investor, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: PolicyException, place: "inside" },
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
