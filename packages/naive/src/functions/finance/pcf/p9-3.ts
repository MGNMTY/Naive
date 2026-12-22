// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_2_8 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { LedgerAccountTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { BoardMeeting } from "../../../records/types/board-meeting.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");

// APQC PCF 8.0, element 10730, name: "Perform general accounting and reporting"
// APQC PCF 8.0, element 10730, definition: "Making statements about business activities and functions. Prepare financial statements (balance sheet, income statement, statement of cash flows, and statement of stockholders' equity) according to accounting concepts and principles. Suggested KPIs"
// Ours, printed from the slots below, name: "Keep the accounts for everything the business earns, spends, owns and owes"
// Ours, printed from the slots below, definition: "Keep the accounts for everything the business earns, spends, owns and owes, so that what came in and went out for everything the business earns, spends, owns and owes can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the money account record, the invoice record and the payment record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. Its other object is the report on the business as its books show it, so that its readers know how the business as its books show it stands, and can trust the figures without asking again. Who reads it is stated by the board record, the ownership record, the obligation record and the publication policy record. What they decide with it is stated by the board record. The period it covers is stated by the financial statement record. What it says is stated by the financial statement record. Its figures come from the journal entry record and trial balance, which activity 9.3.2.8 computes. When it is due is stated by the obligation record and the board meeting record. Who stands behind it is stated by the decision rights record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems, the business changes its people, an invoice is sent, a payment settles, a pay run is paid, an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the constraints, payment, expense claim, pay run, money account, connection, fixed asset, lease, purchase order, invoice, exchange rate, ownership, board, goal and obligation records. It is held to the decision rights, delegation, fixed-asset policy, publication policy and accounting policies records. The finance agent performs it. It writes the ledger account, journal entry, policy and financial statement records. It raises an approval limits request, a financial systems request, a service levels request, an asset register request, a request to deliver a report and a request to file a return or report. It computes trial balance and depreciation. It compiles fixed-asset tax schedule, management report, board financial pack, shareholder report and regulatory report."
export const e9_3: Element = {
  id: "9.3", level: 2, parent: E9,
  pcf_id: 10730,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: LedgerAccount, words: "everything the business earns, spends, owns and owes" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: MoneyAccount }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ReportTemplate, { of: FinancialStatement, words: "the business as its books show it" }, {
      readers: proposed([{ record: Board }, { record: Ownership }, { record: Obligation }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
      decides: proposed({ record: Board }, TEMPLATE_DRAFT),
      period: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
      content: proposed({ record: FinancialStatement }, TEMPLATE_DRAFT),
      source: proposed([{ record: JournalEntry }, { computed: TrialBalanceComputation, from: E9_3_2_8 }], TEMPLATE_DRAFT),
      due: proposed([{ record: Obligation }, { record: BoardMeeting }], TEMPLATE_DRAFT),
      signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
