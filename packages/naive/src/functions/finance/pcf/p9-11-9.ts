// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DutyOverpaymentFound = owed("duty-overpayment-found", "trigger", "an event with no module yet", "duty on goods is found overpaid");
const GoodsReExported = owed("goods-re-exported", "trigger", "an event with no module yet", "goods are re-exported");
const GoodsReturned = owed("goods-returned", "trigger", "an event with no module yet", "goods are returned");

// APQC PCF 8.0, element 14097, name: "Handle restitution"
// APQC PCF 8.0, element 14097, definition: "Administering and overseeing all restitution activities the organization may be subjected to. Manage compliance with apposite legal frameworks. Make any restitution that may be required by law; comply with authorities over any fines or non-financial measures imposed."
// Ours, printed from the slots below, name: "Claim back each transaction for duty that was paid but not owed"
// Ours, printed from the slots below, definition: "Claim back each transaction for duty that was paid but not owed, so that the money for duty that was paid but not owed moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the customs declaration record and the payment record. How much is stated by the payment record and the customs declaration record. What entitles it is stated by the customs declaration record. When it is due, and when it moved, is stated by the payment record. It is approved by nothing, because only money going out needs approval. Where it is booked is stated by the journal entry record. It starts when goods are re-exported, goods are returned or duty on goods is found overpaid. It reads the customs declaration, product and purchase order records. The finance agent performs it. It writes the payment and customs declaration records."
export const e9_11_9: Element = {
  id: "9.11.9", level: 3, parent: E9_11,
  pcf_id: 14097,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("claim back", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: CustomsDeclaration, words: "duty that was paid but not owed" }, {
    parties: proposed([{ record: CustomsDeclaration }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed([{ record: Payment }, { record: CustomsDeclaration }], TEMPLATE_DRAFT),
    reason: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "only money going out needs approval" }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: CustomsDeclaration, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomsDeclaration, place: "inside" },
    { record: Product, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoodsReExported },
    { kind: "event", ref: GoodsReturned },
    { kind: "event", ref: DutyOverpaymentFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
