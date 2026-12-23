// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LetterOfCreditCalledFor = owed("letter-of-credit-called-for", "trigger", "an event with no module yet", "a trade contract calls for a letter of credit");

// APQC PCF 8.0, element 14098, name: "Prepare letter of credit"
// APQC PCF 8.0, element 14098, definition: "Creating a document assuring that a seller will receive payment when certain delivery conditions are met. (If the buyer is unable to make payment on the purchase, a bank covers the outstanding amount.)"
// Ours, printed from the slots below, name: "Arrange the agreement on a bank's promise to pay a seller on delivery"
// Ours, printed from the slots below, definition: "Arrange the agreement on a bank's promise to pay a seller on delivery, so that each side knows what it promised about a bank's promise to pay a seller on delivery, and can hold the other to it. Who is bound is stated by the financial instrument record. What each side must do is stated by the financial instrument record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the financial instrument record. Whether it is kept is seen from the shipment record and the invoice record. What follows when it is not kept is stated by nothing, because the record holds the terms but no field for what follows when they are broken. It starts when a trade contract calls for a letter of credit. It reads the purchase order, supplier, invoice, money account, relationship and customer account records. It is held to the decision rights record. The finance agent performs it. It writes the financial instrument record."
export const e9_11_10: Element = {
  id: "9.11.10", level: 3, parent: E9_11,
  pcf_id: 14098,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: FinancialInstrument, words: "a bank's promise to pay a seller on delivery" }, {
    parties: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    promises: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    kept: proposed([{ record: Shipment }, { record: Invoice }], TEMPLATE_DRAFT),
    broken: proposed({ none: "the record holds the terms but no field for what follows when they are broken" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialInstrument, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: LetterOfCreditCalledFor }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
