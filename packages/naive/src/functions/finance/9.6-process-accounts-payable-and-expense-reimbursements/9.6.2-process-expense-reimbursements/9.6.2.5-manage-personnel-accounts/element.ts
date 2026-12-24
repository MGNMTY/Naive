import { E9_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { ExpenseClaim } from "../../../../../records/types/expense-claim.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10884, name: "Manage personnel accounts"
// APQC PCF 8.0, element 10884, definition: "Maintaining accounts of individuals who are connected with business."
// Ours, printed from the slots below, name: "Keep the accounts for what each person was advanced and has claimed"
// Ours, printed from the slots below, definition: "Keep the accounts for what each person was advanced and has claimed, so that what came in and went out for what each person was advanced and has claimed can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the expense claim record and the payment record. What it stands at is nothing, because no computation yet adds up one person's advances and claims. It is agreed with the payment record. When it is closed is stated by nothing, because no record says when a person's balance is closed. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the payment record is written. It reads the people, expense claim, payment and ledger account records. It is held to the expense policy and delegation records. The finance agent performs it. It writes the expense claim record."
export const e9_6_2_5: Element = {
  id: "9.6.2.5", level: 4, parent: E9_6_2,
  pcf_id: 10884,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: People, words: "what each person was advanced and has claimed" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed([{ record: ExpenseClaim }, { record: Payment }], TEMPLATE_DRAFT),
    balance: proposed({ none: "no computation yet adds up one person's advances and claims" }, TEMPLATE_DRAFT),
    proof: proposed({ record: Payment }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a person's balance is closed" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
    { record: Payment, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
