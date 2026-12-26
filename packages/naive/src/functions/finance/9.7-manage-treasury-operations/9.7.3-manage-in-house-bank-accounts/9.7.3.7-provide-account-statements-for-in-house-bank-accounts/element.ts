import { E9_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, InHouseAccountStatementDocument } from "../../../../shared/owed.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10907, name: "Provide account statements for in-house bank accounts"
// APQC PCF 8.0, element 10907, definition: "Facilitating account statements for all in-house banking activity."
// Ours, printed from the slots below, name: "Send the report on each subsidiary's account with the parent company"
// Ours, printed from the slots below, definition: "Send the report on each subsidiary's account with the parent company, so that its readers know how each subsidiary's account with the parent company stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by nothing, because the design does not say what a subsidiary decides with its statement. The period it covers is stated by the in-house account statement record. What it says is stated by the in-house account statement record. Its figures come from the money account record, the payment record and the journal entry record. When it is due is stated by nothing, because no record sets when a statement is due. Who stands behind it is stated by the artifact record. It starts when the money account record is written, the payment record is written or the journal entry record is written. It reads the money account, payment, journal entry, ledger account and contract records. It is held to the treasury policy record. The finance agent performs it. It compiles in-house account statement."
export const e9_7_3_7: Element = {
  id: "9.7.3.7", level: 4, parent: E9_7_3,
  pcf_id: 10907,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: MoneyAccount, words: "each subsidiary's account with the parent company" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ none: "the design does not say what a subsidiary decides with its statement" }, TEMPLATE_DRAFT),
    period: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MoneyAccount }, { record: Payment }, { record: JournalEntry }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when a statement is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InHouseAccountStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
