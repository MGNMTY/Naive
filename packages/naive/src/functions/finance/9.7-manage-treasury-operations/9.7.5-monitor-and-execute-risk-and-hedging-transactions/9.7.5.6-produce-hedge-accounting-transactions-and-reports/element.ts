import { E9_3_2_8, E9_7_5, E9_7_5_2_2, E9_7_5_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate, ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Exposure, ExposureComputation, FinanceAgent, HedgeCurrencyDecision, HedgeReportDocument, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { HedgeDesignation } from "../../../../../records/types/hedge-designation.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";

// APQC PCF 8.0, element 11214, name: "Produce hedge accounting transactions and reports"
// APQC PCF 8.0, element 11214, definition: "Preparing and documenting accounts and records of all hedging investment transactions to reduce risks due to change in markets."
// Ours, printed from the slots below, name: "Post to the accounts for deals that protect against moving rates and currencies"
// Ours, printed from the slots below, definition: "Post to the accounts for deals that protect against moving rates and currencies, so that what came in and went out for deals that protect against moving rates and currencies can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the financial instrument record and the exchange rate record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by nothing, because no decision right covers who may post an entry. Its other object is the report on protection against moving rates and currencies, so that its readers know how protection against moving rates and currencies stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the whether to hedge a currency decision. The period it covers is stated by the hedge report record. What it says is stated by the hedge report record. Its figures come from the financial instrument record, the exchange rate record, exposure, which task 9.7.5.2.2 computes and exposure, which task 9.7.5.3.2 computes. When it is due is stated by nothing, because no record sets when this report is due. Who stands behind it is stated by the artifact record. It starts when the financial instrument record is written or the exposure record is written. It reads the financial instrument, exchange rate and exposure records. It is held to the hedging policy and decision rights records. The finance agent performs it. It writes the journal entry and hedge designation records. It compiles hedge report."
export const e9_7_5_6: Element = {
  id: "9.7.5.6", level: 4, parent: E9_7_5,
  pcf_id: 11214,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: FinancialInstrument, words: "deals that protect against moving rates and currencies" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ReportTemplate, { of: FinancialInstrument, words: "protection against moving rates and currencies" }, {
      readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
      decides: proposed({ decision: HedgeCurrencyDecision }, TEMPLATE_DRAFT),
      period: proposed({ record: HedgeReportDocument }, TEMPLATE_DRAFT),
      content: proposed({ record: HedgeReportDocument }, TEMPLATE_DRAFT),
      source: proposed([{ record: FinancialInstrument }, { record: ExchangeRate }, { computed: ExposureComputation, from: E9_7_5_2_2 }, { computed: ExposureComputation, from: E9_7_5_3_2 }], TEMPLATE_DRAFT),
      due: proposed({ none: "no record sets when this report is due" }, TEMPLATE_DRAFT),
      signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: HedgeReportDocument, type: "compiled", place: "inside" },
    { record: HedgeDesignation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Exposure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
