import { E13_7_3, E13_8_10, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9_1_5, E9_3_3, E9_3_4, E9_4, E9_4_2_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapitalProjectReturn, CapitalProjectReturnComputation, CapitalProjectSpend, CapitalProjectSpendComputation, FinanceAgent, RegisterAssetRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { VarianceExplanation } from "../../../../records/types/variance-explanation.record.ts";

const CapitalProjectApproved = owed("capital-project-approved", "trigger", "an event with no module yet", "a capital project is approved");

// APQC PCF 8.0, element 10752, name: "Perform capital project accounting"
// APQC PCF 8.0, element 10752, definition: "Accounting for large-scale and large-cost investments. Manage and account for ongoing activities related to capital projects, including setting up new projects, recording project transactions, monitoring and tracking spending, closing and capitalizing projects, and measuring the financial returns on completed projects."
// Ours, printed from the slots below, name: "Keep the accounts for each approved project from its first cost to its finished asset"
// Ours, printed from the slots below, definition: "Keep the accounts for each approved project from its first cost to its finished asset, so that what came in and went out for each approved project from its first cost to its finished asset can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is capital project spend, which activity 9.4.2.3 computes. It is agreed with the purchase order record, the invoice record and the payment record. When it is closed is stated by the project record. Who may post to it is stated by the permission record. It starts when a capital project is approved. It reads the project, purchase order, fixed asset, invoice, payment, budget, decision record, forecast and metric reading records. The finance agent performs it. It writes the journal entry, ledger account, decision record and variance explanation records. It raises a request to register asset. It computes capital project spend and capital project return."
export const e9_4_2: Element = {
  id: "9.4.2", level: 3, parent: E9_4,
  pcf_id: 10752,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Project, words: "each approved project from its first cost to its finished asset" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PurchaseOrder }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ record: Project }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: LedgerAccount, type: "stored", place: "inside" },
    { record: CapitalProjectSpend, type: "computed", place: "inside", by: CapitalProjectSpendComputation },
    { record: CapitalProjectReturn, type: "computed", place: "inside", by: CapitalProjectReturnComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: RegisterAssetRequest, type: "stored", place: "inside" },
    { record: VarianceExplanation, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Budget, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CapitalProjectApproved }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
