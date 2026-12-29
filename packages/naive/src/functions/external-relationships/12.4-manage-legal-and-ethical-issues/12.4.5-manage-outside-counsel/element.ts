import { BUSINESS } from "../../../../core/element-id.ts";
import { E12_4, E12_4_5_6, E12_4_7 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { SupplierTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BudgetAndPaymentRequest, EngageCounselDecision, ExternalRelationshipsAgent, LegalPerformance, LegalPerformanceComputation, OpenTheLegalMatterRequest, SupplierContract } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../records/types/counsel-work.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InterestDeclaration } from "../../../../records/types/interest-declaration.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../records/types/matter-budget.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const LegalQuestionBeyondOwnAnswer = owed("legal-question-beyond-own-answer", "trigger", "an event with no module yet", "a legal question exceeds what the business can answer itself");
const LegalMatterNeedsCounsel = owed("legal-matter-needs-counsel", "trigger", "an event with no module yet", "a legal matter needs counsel");

// APQC PCF 8.0, element 11048, name: "Manage outside counsel"
// APQC PCF 8.0, element 11048, definition: "Managing professionals, sought externally for assistance over legal and ethical concerns. Administer and oversee assistance from subject matter experts and professionals for sourcing expert opinion and counseling over legal and ethical matters."
// Ours, printed from the slots below, name: "Manage each supplier of legal help from outside the business"
// Ours, printed from the slots below, definition: "Manage each supplier of legal help from outside the business, so that the business can count on where legal help from outside the business comes from, and on what it pays for it. The person or organization is stated by the legal matter record and the party record. What it supplies is stated by the engage counsel decision and the legal matter record. On what terms is stated by the supplier contract record and the legal matter record. How well it does is seen from legal performance, which activity 12.4.5.6 computes. How far the business relies on it is stated by the legal matter record. Who could replace it is stated by nothing, because no record names another firm that could take over a matter. It starts when a legal question exceeds what the business can answer itself or a legal matter needs counsel. It reads the risk, obligation, legal matter, budget, money summary, authority notice, contract, party, people, invoice, supplier, payment and spend register records. It is held to the decision rights record. The external relationships agent performs it. It writes the legal matter, interest declaration, matter budget and counsel work records. It records the engage counsel decision. It raises a request to open the legal matter and a budget and payment request. It computes legal performance."
export const e12_4_5: Element = {
  id: "12.4.5", level: 3, parent: E12_4,
  pcf_id: 11048,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SupplierTemplate, { of: LegalMatter, words: "legal help from outside the business" }, {
    who: proposed([{ record: LegalMatter }, { record: Party }], TEMPLATE_DRAFT),
    supplies: proposed([{ decision: EngageCounselDecision }, { record: LegalMatter }], TEMPLATE_DRAFT),
    terms: proposed([{ record: SupplierContract }, { record: LegalMatter }], TEMPLATE_DRAFT),
    does: proposed({ computed: LegalPerformanceComputation, from: E12_4_5_6 }, TEMPLATE_DRAFT),
    relied_on: proposed({ record: LegalMatter }, TEMPLATE_DRAFT),
    instead: proposed({ none: "no record names another firm that could take over a matter" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EngageCounselDecision, type: "stored", place: "inside" },
    { record: OpenTheLegalMatterRequest, type: "stored", place: "inside" },
    { record: BudgetAndPaymentRequest, type: "stored", place: "inside" },
    { record: LegalPerformance, type: "computed", place: "inside", by: LegalPerformanceComputation },
    { record: LegalMatter, type: "stored", place: "inside" },
    { record: InterestDeclaration, type: "stored", place: "inside" },
    { record: MatterBudget, type: "stored", place: "inside" },
    { record: CounselWork, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: AuthorityNotice, place: "inside" },
    { record: Contract, place: "inside" },
    { record: Party, place: "inside" },
    { record: People, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Payment, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LegalQuestionBeyondOwnAnswer },
    { kind: "event", ref: LegalMatterNeedsCounsel },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E12_4_7,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};
