import { E9_9_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10932, name: "Prepare foreign taxes"
// APQC PCF 8.0, element 10932, definition: "Preparing reports about paid or accrued foreign taxes to an overseas country."
// Ours, printed from the slots below, name: "Prepare the report on tax owed abroad for a period"
// Ours, printed from the slots below, definition: "Prepare the report on tax owed abroad for a period, so that its readers know how tax owed abroad for a period stands, and can trust the figures without asking again. Who reads it is stated by the tax registration record. What they decide with it is stated by the authority notice record. The period it covers is stated by the request record. What it says is stated by the request record. Its figures come from the journal entry record, the invoice record and the exchange rate record. When it is due is stated by the obligation record and the tax registration record. Who stands behind it is stated by the decision rights record. It starts when the filing date on a tax obligation nears or a period ends. It reads the tax registration, journal entry, invoice, exchange rate, payment, obligation and request records. It is held to the obligation record. The finance agent performs it. It writes the request record."
export const e9_9_2_3: Element = {
  id: "9.9.2.3", level: 4, parent: E9_9_2,
  pcf_id: 10932,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: TaxRegistration, words: "tax owed abroad for a period" }, {
    readers: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    decides: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    period: proposed({ record: Request }, TEMPLATE_DRAFT),
    content: proposed({ record: Request }, TEMPLATE_DRAFT),
    source: proposed([{ record: JournalEntry }, { record: Invoice }, { record: ExchangeRate }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxRegistration, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Request, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E9_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
