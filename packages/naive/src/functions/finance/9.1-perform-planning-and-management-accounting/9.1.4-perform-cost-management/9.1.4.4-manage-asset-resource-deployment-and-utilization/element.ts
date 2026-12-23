import { E9_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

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
