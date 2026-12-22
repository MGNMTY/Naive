// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_11 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../metamodel/derivations.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TradeScreening } from "../../../records/types/trade-screening.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomsDeclarationReady = owed("customs-declaration-ready", "trigger", "an event with no module yet", "a customs declaration is ready");

// APQC PCF 8.0, element 14094, name: "Communicate with customs"
// APQC PCF 8.0, element 14094, definition: "Communicating with the customs department to ensure fluid compliance. Share pertinent information mandated by law with the government agency that controls and collects the duties levied for the international exchange of products/services."
// Ours, printed from the slots below, name: "Send the communication about a shipment that customs must clear"
// Ours, printed from the slots below, definition: "Send the communication about a shipment that customs must clear, so that the people a shipment that customs must clear matters to know what they need to know, in time to use it. Whom it is for is stated by the customs declaration record. What it says is stated by the customs declaration record. In whose name it is sent is stated by the customs declaration record. Where and when it reaches them is stated by the customs declaration record. What it changed is seen from the customs declaration record. It goes out only once approved by the decision rights record. It starts when a customs declaration is ready. It reads the customs declaration, trade screening, purchase order, supplier and customer account records. It is held to the decision rights record. The founder performs it. It writes the customs declaration and payment records."
export const e9_11_6: Element = {
  id: "9.11.6", level: 3, parent: E9_11,
  pcf_id: 14094,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: CustomsDeclaration, words: "a shipment that customs must clear" }, {
    audience: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    message: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    sender: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    channel: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    effect: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomsDeclaration, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomsDeclaration, place: "inside" },
    { record: TradeScreening, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CustomsDeclarationReady }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure fluid compliance", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
