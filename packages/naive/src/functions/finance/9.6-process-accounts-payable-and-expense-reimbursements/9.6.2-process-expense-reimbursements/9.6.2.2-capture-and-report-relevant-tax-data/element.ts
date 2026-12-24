import { E9_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TaxTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ExpenseClaim } from "../../../../../records/types/expense-claim.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10881, name: "Capture and report relevant tax data"
// APQC PCF 8.0, element 10881, definition: "Collecting and reporting all pertinent information regarding the taxes paid by the organization's employees."
// Ours, printed from the slots below, name: "Record the taxes on costs staff claim back"
// Ours, printed from the slots below, definition: "Record the taxes on costs staff claim back, so that the right tax on costs staff claim back is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the expense claim record. How much is owed is stated by the expense claim record. When it is filed and paid is stated by the tax registration record. The figure is proved by the expense claim record. The return is signed only by the decision rights record. It starts when a person submits an expense claim. It reads the expense claim, tax registration and ledger account records. It is held to the expense policy and delegation records. The finance agent performs it. It writes the expense claim record."
export const e9_6_2_2: Element = {
  id: "9.6.2.2", level: 4, parent: E9_6_2,
  pcf_id: 10881,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: ExpenseClaim, words: "costs staff claim back" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    amount: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    due: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    proof: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
