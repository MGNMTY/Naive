import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_7_3, E13_8_10, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9, E9_3_2, E9_3_4, E9_9 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TaxTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, FixedAssetTaxScheduleDocument, PeriodEnded, TaxCompliance, TaxComplianceComputation, TaxReturnDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../records/types/exchange-rate.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";

const TaxFilingDateNear = owed("tax-filing-date-near", "trigger", "a schedule with no module yet", "the filing date on a tax obligation nears");

// APQC PCF 8.0, element 10766, name: "Process taxes"
// APQC PCF 8.0, element 10766, definition: "Processing the taxes of the organization in line with the regional taxation structure, including corporate, property, excise, and service taxes."
// Ours, printed from the slots below, name: "Work out and file the taxes on each period's sales, profit, pay and property"
// Ours, printed from the slots below, definition: "Work out and file the taxes on each period's sales, profit, pay and property, so that the right tax on each period's sales, profit, pay and property is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the journal entry record, the invoice record, the pay run record and the fixed-asset tax schedule record. How much is owed is stated by the request record. When it is filed and paid is stated by the obligation record and the tax registration record. The figure is proved by the journal entry record, the invoice record and the pay run record. The return is signed only by the decision rights record. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry, invoice, pay run, fixed-asset tax schedule, obligation, payment, exchange rate, filing, authority notice, decision record and request records. It is held to the obligation record. The finance agent performs it. It writes the journal entry, decision record and request records. It computes tax compliance. It compiles tax return."
export const e9_9_2: Element = {
  id: "9.9.2", level: 3, parent: E9_9,
  pcf_id: 10766,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out and file", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: JournalEntry, words: "each period's sales, profit, pay and property" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed([{ record: JournalEntry }, { record: Invoice }, { record: PayRun }, { record: FixedAssetTaxScheduleDocument }], TEMPLATE_DRAFT),
    amount: proposed({ record: Request }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    proof: proposed([{ record: JournalEntry }, { record: Invoice }, { record: PayRun }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TaxReturnDocument, type: "compiled", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: TaxCompliance, type: "computed", place: "inside", by: TaxComplianceComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: FixedAssetTaxScheduleDocument, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Payment, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Filing, place: "inside" },
    { record: AuthorityNotice, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Request, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Obligation, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: TaxFilingDateNear },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
