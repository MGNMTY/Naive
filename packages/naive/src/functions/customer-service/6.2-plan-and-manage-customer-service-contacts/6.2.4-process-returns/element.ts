import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_6, E10_4_7 } from "../../../assets/handles.ts";
import { E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E6, E6_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CustomerServiceAgent, ReceiveStockRequest, RefundDecision, RefundPaymentRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CustomerReturnRequested = owed("customer-return-requested", "trigger", "a request with no module yet", "a customer asks to return goods");

// APQC PCF 8.0, element 20094, name: "Process returns"
// APQC PCF 8.0, element 20094, definition: "Acquiring returns and identify if the returns are scraped or salvaged."
// Ours, printed from the slots below, name: "Run the process for taking goods back from customers"
// Ours, printed from the slots below, definition: "Run the process for taking goods back from customers, so that taking goods back from customers comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the sales order record, the product record and the relationship record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record and the decision rights record. What comes out is stated by the return authorisation record and the refund decision. Whether it goes right is seen from the return authorisation record. Who answers for it is stated by the process record. It starts when a customer asks to return goods. It reads the support case, support policy, sales order, product and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the return authorisation and returned item records. It records the refund decision. It raises a request to refund payment and a request to receive stock."
export const e6_2_4: Element = {
  id: "6.2.4", level: 3, parent: E6_2,
  pcf_id: 20094,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ReturnAuthorisation, words: "taking goods back from customers" }, {
    start: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    uses: proposed([{ record: SalesOrder }, { record: Product }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: ReturnAuthorisation }, { decision: RefundDecision }], TEMPLATE_DRAFT),
    watched: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundDecision, type: "stored", place: "inside" },
    { record: RefundPaymentRequest, type: "stored", place: "inside" },
    { record: ReceiveStockRequest, type: "stored", place: "inside" },
    { record: ReturnedItem, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: CustomerReturnRequested }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_6,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E10_4_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
