// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_7 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { IssueTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FraudCase } from "../../../records/types/fraud-case.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ReportFraudDecision = owed("report-fraud", "decision", "a decision kind with no module yet", "whether to report a fraud");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const LegalMatterRequest = owed("legal-matter", "request", "a request kind with no module yet", "legal matter");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerDisputeRaised = owed("customer-dispute-raised", "trigger", "an event with no module yet", "a customer disputes a charge or payment");
const FraudOrDisputeReported = owed("fraud-or-dispute-reported", "trigger", "an event with no module yet", "a person reports a fraud or dispute");
const MoneyAccountAnomalyFound = owed("money-account-anomaly-found", "trigger", "an event with no module yet", "an anomaly is found on a money account");
const SupplierDisputeRaised = owed("supplier-dispute-raised", "trigger", "an event with no module yet", "a supplier disputes a charge or payment");

// APQC PCF 8.0, element 16958, name: "Manage financial fraud/dispute cases"
// APQC PCF 8.0, element 16958, definition: "Handling cases that involve financial fraud. Resolve disputes."
// Ours, printed from the slots below, name: "Handle each issue with money that was stolen or is in dispute"
// Ours, printed from the slots below, definition: "Handle each issue with money that was stolen or is in dispute, so that what has gone wrong with money that was stolen or is in dispute is put right, and does not come back. What went wrong is stated by the fraud case record. Whom it harms, and how badly, is stated by the fraud case record. Why it happened is stated by the fraud case record. What puts it right is stated by the whether to report a fraud decision and the fraud case record. Who answers for it is stated by nothing, because a fraud case has no field for who answers for it. That it is over is shown by the fraud case record. It starts when an anomaly is found on a money account, a customer disputes a charge or payment, a supplier disputes a charge or payment or a person reports a fraud or dispute. It reads the money account, payment, invoice, risk, supplier, people and customer account records. It is held to the decision rights record. The finance agent performs it. It writes the fraud case record. It records the whether to report a fraud decision. It raises a legal matter request."
export const e9_7_6: Element = {
  id: "9.7.6", level: 3, parent: E9_7,
  pcf_id: 16958,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: FraudCase, words: "money that was stolen or is in dispute" }, {
    what: proposed({ record: FraudCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: FraudCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: FraudCase }, TEMPLATE_DRAFT),
    fix: proposed([{ decision: ReportFraudDecision }, { record: FraudCase }], TEMPLATE_DRAFT),
    owner: proposed({ none: "a fraud case has no field for who answers for it" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: FraudCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FraudCase, type: "stored", place: "inside" },
    { record: ReportFraudDecision, type: "stored", place: "inside" },
    { record: LegalMatterRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: People, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MoneyAccountAnomalyFound },
    { kind: "event", ref: CustomerDisputeRaised },
    { kind: "event", ref: SupplierDisputeRaised },
    { kind: "event", ref: FraudOrDisputeReported },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
