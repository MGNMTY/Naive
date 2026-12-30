import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_1, E9_1_4_2, E9_6_1, E9_6_2, E9_6_3 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CostTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CostDriverMeasures, CostDriverMeasuresComputation, FinanceAgent, IntakeFinished } from "../../../shared/owed.ts";
import { E4_1_6, E4_2_4 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

const MonthlySpendReviewDue = owed("monthly-spend-review-due", "trigger", "a schedule with no module yet", "the monthly spend review falls due");
const RecurringChargeAppeared = owed("recurring-charge-appeared", "trigger", "an event with no module yet", "a new recurring charge appears on a money account");

// APQC PCF 8.0, element 10740, name: "Perform cost management"
// APQC PCF 8.0, element 10740, definition: "Deciding which expenses can be avoided to reduce some costs and increase revenues. Plan and control the organization's budget to forecast future expenditures."
// Ours, printed from the slots below, name: "Keep down the cost of running the business"
// Ours, printed from the slots below, definition: "Keep down the cost of running the business, so that the business knows what running the business really takes, and whether it is worth it. The amount is stated by the spend register record and the journal entry record. What makes it go up or down is stated by cost driver measures, which activity 9.1.4.2 computes. What it buys is stated by the spend register record, the fixed asset record and the lease record. What it is charged to is stated by the ledger account record and the budget record. What is done about it is stated by the spend register record. It starts when the intake of a new business is finished, the monthly spend review falls due or a new recurring charge appears on a money account. It reads the connection, fixed asset, lease, invoice, payment, journal entry, budget, spend register and metric reading records. It is held to the decision rights record. The finance agent performs it. It writes the spend register and ledger account records. It computes cost driver measures."
export const e9_1_4: Element = {
  id: "9.1.4", level: 3, parent: E9_1,
  pcf_id: 10740,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: SpendRegister, words: "running the business" }, {
    amount: proposed([{ record: SpendRegister }, { record: JournalEntry }], TEMPLATE_DRAFT),
    cause: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    buys: proposed([{ record: SpendRegister }, { record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    charged_to: proposed([{ record: LedgerAccount }, { record: Budget }], TEMPLATE_DRAFT),
    answer: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SpendRegister, type: "stored", place: "inside" },
    { record: LedgerAccount, type: "stored", place: "inside" },
    { record: CostDriverMeasures, type: "computed", place: "inside", by: CostDriverMeasuresComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: MonthlySpendReviewDue },
    { kind: "event", ref: RecurringChargeAppeared },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reduce some costs and increase revenues", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E4_2_4,"kind":"control"},{"to":E9_6_3,"kind":"control"},{"to":E9_6_2,"kind":"control"},{"to":E4_1_6,"kind":"control"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
