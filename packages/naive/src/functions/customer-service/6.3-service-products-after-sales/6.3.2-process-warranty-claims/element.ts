import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_1_5, E13_4_4, E13_5_3, E13_7_3, E13_8_10, E13_8_6 } from "../../../capabilities/handles.ts";
import { E6, E6_3, E6_3_3, E6_5_4, E6_5_4_2 } from "../../handles.ts";
import { E9_3_2, E9_3_4, E9_7_2 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { ApproveOrRejectClaimDecision, AuthorizePaymentDecision, CorrectiveActionRequest, CustomerServiceAgent, FieldServiceAndPartRequest, PayClaimRequest, ReplyDocument, WarrantyPerformanceComputation, WarrantyPolicy } from "../../../shared/owed.ts";
import { E4_1_8 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const WarrantyClaimArrived = owed("warranty-claim-arrived", "trigger", "a request with no module yet", "a warranty claim arrives on a support channel");

// APQC PCF 8.0, element 12669, name: "Process warranty claims"
// APQC PCF 8.0, element 12669, definition: "Identifying, investigating, and processes warranty claims. This process includes: receipt and validation of a warranty claim; definition and diagnosis /root cause analysis of an issue and recommendation for corrective action; the determination of responsibility for settlement of the claim; the transaction being approved or denied; and the originator being notified and payment authorized. In the case of a recurring event, further investigation (definition and diagnosis or root cause analysis) is performed, and a recommendation for corrective action is made and implemented in production/design. It ends when the claim is closed. Suggested KPI"
// Ours, printed from the slots below, name: "Run the process for settling warranty claims"
// Ours, printed from the slots below, definition: "Run the process for settling warranty claims, so that settling warranty claims comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the product record, the sales order record, the product registration record and the supplier record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record, the warranty policy record and the decision rights record. What comes out is stated by the approve or reject claim decision, the authorize payment decision and the reply record. Whether it goes right is seen from the support case record and warranty performance, which activity 6.5.4.2 computes. Who answers for it is stated by the process record. It starts when a warranty claim arrives on a support channel. It reads the support policy, product, sales order, product registration, supplier, obligation, bug, payment, relationship, artifact and return authorisation records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case, warranty claim, returned item, decision record, interaction and request records. It records the approve or reject claim and authorize payment decisions. It raises a request to pay claim, a field service and part request and a corrective action request. It compiles reply."
export const e6_3_2: Element = {
  id: "6.3.2", level: 3, parent: E6_3,
  pcf_id: 12669,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SupportCase, words: "settling warranty claims" }, {
    start: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: SalesOrder }, { record: ProductRegistration }, { record: Supplier }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ decision: ApproveOrRejectClaimDecision }, { decision: AuthorizePaymentDecision }, { record: ReplyDocument }], TEMPLATE_DRAFT),
    watched: proposed([{ record: SupportCase }, { computed: WarrantyPerformanceComputation, from: E6_5_4_2 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: ApproveOrRejectClaimDecision, type: "stored", place: "inside" },
    { record: AuthorizePaymentDecision, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: PayClaimRequest, type: "stored", place: "inside" },
    { record: FieldServiceAndPartRequest, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
    { record: ReturnedItem, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ProductRegistration, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Artifact, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: WarrantyClaimArrived }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E6_5_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E6_3_3,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_5_3,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
