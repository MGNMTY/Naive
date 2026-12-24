import { E9_7_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, InvestmentPolicyControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../../../records/types/exit.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { FounderAgreement } from "../../../../../records/types/founder-agreement.record.ts";
import { FundTerms } from "../../../../../records/types/fund-terms.record.ts";
import { FundThesis } from "../../../../../records/types/fund-thesis.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { Raise } from "../../../../../records/types/raise.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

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
