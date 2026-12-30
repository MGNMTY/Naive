import { BUSINESS } from "../../../../core/element-id.ts";
import { E6_3, E6_3_3_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CustomerServiceAgent, PursueRecoveryDecision, RecoverCostRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupplierRecoveryClaim } from "../../../../records/types/supplier-recovery-claim.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";

const SupplierNamedResponsible = owed("supplier-named-responsible", "trigger", "an event with no module yet", "a claim's investigation names a supplier as responsible");

// APQC PCF 8.0, element 20106, name: "Manage supplier recovery"
// APQC PCF 8.0, element 20106, definition: "Managing the recovery of costs from suppliers for individual claims."
// Ours, printed from the slots below, name: "Manage the process for recovering the cost of warranty claims from suppliers"
// Ours, printed from the slots below, definition: "Manage the process for recovering the cost of warranty claims from suppliers, so that recovering the cost of warranty claims from suppliers comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the supplier record, the purchase order record and the recall record. The steps are stated by the process record. The rules it is held to are stated by the decision rights record. What comes out is stated by the pursue recovery decision and a request to recover cost that activity 6.3.3.2 raises. Whether it goes right is seen from nothing, because nothing works out how much of the cost suppliers pay back. Who answers for it is stated by the process record. It starts when a claim's investigation names a supplier as responsible. It reads the support case, supplier, purchase order, recall, warranty claim and product registration records. It is held to the decision rights record. The customer service agent performs it. It writes the supplier recovery claim, decision record and request records. It records the pursue recovery decision. It raises a request to recover cost."
export const e6_3_3: Element = {
  id: "6.3.3", level: 3, parent: E6_3,
  pcf_id: 20106,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Supplier, words: "recovering the cost of warranty claims from suppliers" }, {
    start: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Supplier }, { record: PurchaseOrder }, { record: Recall }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed([{ decision: PursueRecoveryDecision }, { request: RecoverCostRequest, raised_by: E6_3_3_2 }], TEMPLATE_DRAFT),
    watched: proposed({ none: "nothing works out how much of the cost suppliers pay back" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PursueRecoveryDecision, type: "stored", place: "inside" },
    { record: RecoverCostRequest, type: "stored", place: "inside" },
    { record: SupplierRecoveryClaim, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Recall, place: "inside" },
    { record: WarrantyClaim, place: "inside" },
    { record: ProductRegistration, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: SupplierNamedResponsible }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
