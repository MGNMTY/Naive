// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_3, E6_3_3, E6_3_3_2 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, DecisionTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PursueRecoveryDecision = owed("pursue-recovery", "decision", "a decision kind with no module yet", "pursue recovery");
const RecoverCostRequest = owed("recover-cost", "request", "a request kind with no module yet", "recover cost");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplierNamedResponsible = owed("supplier-named-responsible", "trigger", "an event with no module yet", "a claim's investigation names a supplier as responsible");

// APQC PCF 8.0, element 20106, name: "Manage supplier recovery"
// APQC PCF 8.0, element 20106, definition: "Managing the recovery of costs from suppliers for individual claims."
// Ours, printed from the slots below, name: "Manage the process for recovering the cost of warranty claims from suppliers"
// Ours, printed from the slots below, definition: "Manage the process for recovering the cost of warranty claims from suppliers, so that recovering the cost of warranty claims from suppliers comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the supplier record, the purchase order record and the recall record. The steps are stated by the process record. The rules it is held to are stated by the decision rights record. What comes out is stated by the pursue recovery decision and a request to recover cost that activity 6.3.3.2 raises. Whether it goes right is seen from nothing, because nothing works out how much of the cost suppliers pay back. Who answers for it is stated by the process record. It starts when a claim's investigation names a supplier as responsible. It reads the support case, supplier, purchase order and recall records. It is held to the decision rights record. The customer service agent performs it. It records the pursue recovery decision. It raises a request to recover cost."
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
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Recall, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: SupplierNamedResponsible }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20107, name: "Create supplier recovery claims"
// APQC PCF 8.0, element 20107, definition: "Raising a supplier recovery claim. This is based off the decision made in Receive investigation result/recommendation for corrective action [20100]."
// Ours, printed from the slots below, name: "Make the decision about claiming a cost back from a supplier"
// Ours, printed from the slots below, definition: "Make the decision about claiming a cost back from a supplier, so that the choice about claiming a cost back from a supplier is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by nothing, because no record lists what else could be done about the cost. The options are judged by the purchase order record. What is known about each option is stated by the support case record and the supplier record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to recover cost that activity 6.3.3.2 raises. It starts when a claim's investigation names a supplier as responsible. It reads the support case, supplier and purchase order records. It is held to the decision rights record. The founder performs it. It records the pursue recovery decision."
export const e6_3_3_1: Element = {
  id: "6.3.3.1", level: 4, parent: E6_3_3,
  pcf_id: 20107,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PursueRecoveryDecision, words: "claiming a cost back from a supplier" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists what else could be done about the cost" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Supplier }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: RecoverCostRequest, raised_by: E6_3_3_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PursueRecoveryDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20108, name: "Negotiate recoveries with suppliers"
// APQC PCF 8.0, element 20108, definition: "Arranging the returns of recalled products to suppliers."
// Ours, printed from the slots below, name: "Negotiate the agreement on what a supplier pays back or takes back"
// Ours, printed from the slots below, definition: "Negotiate the agreement on what a supplier pays back or takes back, so that each side knows what it promised about what a supplier pays back or takes back, and can hold the other to it. Who is bound is stated by the supplier record and the purchase order record. What each side must do is stated by a request to recover cost that activity 6.3.3.2 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by nothing, because no record gives the settlement a start or an end. Whether it is kept is seen from the payment record. What follows when it is not kept is stated by nothing, because nothing says what follows when a supplier does not pay. It starts when the pursue recovery decision is taken. It reads the pursue recovery, support case, supplier, purchase order and recall records. It is held to the decision rights record. The customer service agent performs it. It raises a request to recover cost."
export const e6_3_3_2: Element = {
  id: "6.3.3.2", level: 4, parent: E6_3_3,
  pcf_id: 20108,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: Supplier, words: "what a supplier pays back or takes back" }, {
    parties: proposed([{ record: Supplier }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    promises: proposed({ request: RecoverCostRequest, raised_by: E6_3_3_2 }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ none: "no record gives the settlement a start or an end" }, TEMPLATE_DRAFT),
    kept: proposed({ record: Payment }, TEMPLATE_DRAFT),
    broken: proposed({ none: "nothing says what follows when a supplier does not pay" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RecoverCostRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PursueRecoveryDecision, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Recall, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
