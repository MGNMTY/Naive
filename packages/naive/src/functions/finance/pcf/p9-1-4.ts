// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_1, E9_1_4, E9_1_4_2, E9_6_1, E9_6_2, E9_6_3 } from "./handles.ts";
import { E4_1_6, E4_2_4 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, CostTemplate, MetricTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CostDriverMeasuresComputation = owed("cost-driver-measures", "computation", "a computation with no module yet");
const CostDriverMeasures = owed("cost-driver-measures", "record-type", "a derived record type with no module yet");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const MonthlySpendReviewDue = owed("monthly-spend-review-due", "trigger", "a schedule with no module yet", "the monthly spend review falls due");
const RecurringChargeAppeared = owed("recurring-charge-appeared", "trigger", "an event with no module yet", "a new recurring charge appears on a money account");

// APQC PCF 8.0, element 10740, name: "Perform cost management"
// APQC PCF 8.0, element 10740, definition: "Deciding which expenses can be avoided to reduce some costs and increase revenues. Plan and control the organization's budget to forecast future expenditures."
// Ours, printed from the slots below, name: "Keep down the cost of running the business"
// Ours, printed from the slots below, definition: "Keep down the cost of running the business, so that the business knows what running the business really takes, and whether it is worth it. The amount is stated by the spend register record and the journal entry record. What makes it go up or down is stated by cost driver measures, which activity 9.1.4.2 computes. What it buys is stated by the spend register record, the fixed asset record and the lease record. What it is charged to is stated by the ledger account record and the budget record. What is done about it is stated by the spend register record. It starts when the intake of a new business is finished, the monthly spend review falls due or a new recurring charge appears on a money account. It reads the connection, fixed asset, lease, invoice, payment, journal entry, budget and spend register records. It is held to the decision rights record. The finance agent performs it. It writes the spend register and ledger account records. It computes cost driver measures."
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

// APQC PCF 8.0, element 10778, name: "Determine key cost drivers"
// APQC PCF 8.0, element 10778, definition: "Defining cost drivers for a particular activity."
// Ours, printed from the slots below, name: "Set the classification of causes of cost"
// Ours, printed from the slots below, definition: "Set the classification of causes of cost, so that two people put the same causes of cost in the same group. The groups are stated by the ledger account record. Which group is part of which is stated by nothing, because cost drivers are held as one flat list, with none under another. What puts a thing in a group is stated by nothing, because no record says how to tell which driver a cost follows. Who relies on it is stated by cost driver measures, which activity 9.1.4.2 computes. It is changed only by the permission record. It starts when the intake of a new business is finished, the monthly spend review falls due or a new recurring charge appears on a money account. It reads the ledger account, journal entry and spend register records. It is held to the decision rights record. The finance agent performs it. It writes the ledger account record."
export const e9_1_4_1: Element = {
  id: "9.1.4.1", level: 4, parent: E9_1_4,
  pcf_id: 10778,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: LedgerAccount, words: "causes of cost" }, {
    groups: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    order: proposed({ none: "cost drivers are held as one flat list, with none under another" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how to tell which driver a cost follows" }, TEMPLATE_DRAFT),
    used_by: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LedgerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10779, name: "Measure cost drivers"
// APQC PCF 8.0, element 10779, definition: "Calculating cost drivers."
// Ours, printed from the slots below, name: "Measure each metric of each cause of cost"
// Ours, printed from the slots below, definition: "Measure each metric of each cause of cost, so that how each cause of cost is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the ledger account record and the metric record. It is worked out by the metric record. The latest reading is cost driver measures, which activity 9.1.4.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the ledger account record is written. It reads the ledger account and journal entry records. It is held to the decision rights record. The finance agent performs it. It computes cost driver measures."
export const e9_1_4_2: Element = {
  id: "9.1.4.2", level: 4, parent: E9_1_4,
  pcf_id: 10779,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: LedgerAccount, words: "each cause of cost" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: LedgerAccount }, { record: Metric }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CostDriverMeasures, type: "computed", place: "inside", by: CostDriverMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10780, name: "Determine critical activities"
// APQC PCF 8.0, element 10780, definition: "Determine the activities that hinder the progress of finance activities. This requires the organization to determine those business activities carried out by the financial function of the organization and which are indispensable. This undertaking helps the organization triangulate those activities which are essential and where costs cannot be slashed."
// Ours, printed from the slots below, name: "Decide the classification of paid services as critical or not"
// Ours, printed from the slots below, definition: "Decide the classification of paid services as critical or not, so that two people put the same paid services as critical or not in the same group. The groups are stated by nothing, because the spend register has no field yet that marks a service as critical. Which group is part of which is stated by nothing, because critical and not critical stand side by side, and neither is part of the other. What puts a thing in a group is stated by the connection record. Who relies on it is stated by the continuity plan record and the spend register record. It is changed only by the decision rights record. It starts when the intake of a new business is finished, the monthly spend review falls due or a new recurring charge appears on a money account. It reads the spend register and connection records. It is held to the decision rights record. The finance agent performs it. It writes the spend register record."
export const e9_1_4_3: Element = {
  id: "9.1.4.3", level: 4, parent: E9_1_4,
  pcf_id: 10780,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: SpendRegister, words: "paid services as critical or not" }, {
    groups: proposed({ none: "the spend register has no field yet that marks a service as critical" }, TEMPLATE_DRAFT),
    order: proposed({ none: "critical and not critical stand side by side, and neither is part of the other" }, TEMPLATE_DRAFT),
    test: proposed({ record: Connection }, TEMPLATE_DRAFT),
    used_by: proposed([{ record: ContinuityPlan }, { record: SpendRegister }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10781, name: "Manage asset resource deployment and utilization"
// APQC PCF 8.0, element 10781, definition: "Distributing or allocating asset resources in different processes for optimal utilization."
// Ours, printed from the slots below, name: "Share out the resources for each part of the business"
// Ours, printed from the slots below, definition: "Share out the resources for each part of the business, so that the work of each part of the business is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the spend register record. What is there is stated by the spend register record, the fixed asset record and the lease record. When it is needed is stated by the spend register record. Where it comes from is stated by the spend register record and the connection record. What it costs is stated by the spend register record and the lease record. What happens when there is not enough is stated by nothing, because no record says what a function does when a service or an asset is not there. It starts when the intake of a new business is finished, the monthly spend review falls due or a new recurring charge appears on a money account. It reads the spend register, connection, fixed asset, lease, invoice, payment and budget records. It is held to the decision rights record. The finance agent performs it. It writes the spend register record."
export const e9_1_4_4: Element = {
  id: "9.1.4.4", level: 4, parent: E9_1_4,
  pcf_id: 10781,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("share out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: SpendRegister, words: "each part of the business" }, {
    what: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    have: proposed([{ record: SpendRegister }, { record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    when: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    from: proposed([{ record: SpendRegister }, { record: Connection }], TEMPLATE_DRAFT),
    cost: proposed([{ record: SpendRegister }, { record: Lease }], TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what a function does when a service or an asset is not there" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Connection, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
