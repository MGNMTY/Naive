import { E9_7_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10900, name: "Analyze, negotiate, resolve, and confirm bank fees"
// APQC PCF 8.0, element 10900, definition: "Studying and finalizing bank fees for services provided by banks. Negotiate and finalize nominal fees that bank charges for various services, such as requesting a deposit slip or counter check or certifying papers."
// Ours, printed from the slots below, name: "Negotiate the cost of using a bank"
// Ours, printed from the slots below, definition: "Negotiate the cost of using a bank, so that the business knows what using a bank really takes, and whether it is worth it. The amount is stated by the payment record. What makes it go up or down is stated by the contract record. What it buys is stated by the contract record and the money account record. What it is charged to is stated by the ledger account record. What is done about it is stated by nothing, because the design names no record or decision for the fees agreed with a bank. It starts when the money account record is written or the payment record is written. It reads the relationship, money account and payment records. It is held to the decision rights record. The founder performs it."
export const e9_7_2_8: Element = {
  id: "9.7.2.8", level: 4, parent: E9_7_2,
  pcf_id: 10900,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("negotiate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Payment, words: "using a bank" }, {
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    cause: proposed({ record: Contract }, TEMPLATE_DRAFT),
    buys: proposed([{ record: Contract }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design names no record or decision for the fees agreed with a bank" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("The design has this activity decide on bank fees, but the process lists only the decision on the timing of payments."),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
