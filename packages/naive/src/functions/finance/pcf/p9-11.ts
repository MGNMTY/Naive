// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TradeScreening } from "../../../records/types/trade-screening.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TradeDocumentsDocument = owed("trade-documents", "document-kind", "a document kind with no module yet", "trade documents");

// APQC PCF 8.0, element 17059, name: "Perform global trade services"
// APQC PCF 8.0, element 17059, definition: "Making and collecting payments for transactions in products/services, and transporting them to interested markets."
// Ours, printed from the slots below, name: "Run the process for buying and selling goods across borders"
// Ours, printed from the slots below, definition: "Run the process for buying and selling goods across borders, so that buying and selling goods across borders comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the product record, the purchase order record and the supplier record. The steps are stated by the process record. The rules it is held to are stated by the obligation record and the policy record. What comes out is stated by the customs declaration record and the trade documents record. Whether it goes right is seen from the trade screening record. Who answers for it is stated by the process record. It starts when a new customer is added, a supplier is added, a new investor is added, a restricted party list is updated, a product is added, a new trade destination is added, a product is first shipped across a border, a trade amount is in another currency, goods are booked to cross a border, a customs declaration is ready, a shipment is booked, goods qualify under a trade agreement, goods are re-exported, goods are returned, duty on goods is found overpaid or a trade contract calls for a letter of credit. It reads the exchange rate, obligation, product, purchase order, supplier, invoice, money account, relationship and customer account records. It is held to the decision rights record. The finance agent performs it. It writes the trade screening, journal entry, payment, customs declaration and financial instrument records. It records the how a sanctions screening match is settled, whether an export or import needs a licence and tariff classification decisions. It raises a request to record the tariff classification on the product. It compiles trade documents."
export const e9_11: Element = {
  id: "9.11", level: 2, parent: E9,
  pcf_id: 17059,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: CustomsDeclaration, words: "buying and selling goods across borders" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: PurchaseOrder }, { record: Supplier }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed([{ record: CustomsDeclaration }, { record: TradeDocumentsDocument }], TEMPLATE_DRAFT),
    watched: proposed({ record: TradeScreening }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
