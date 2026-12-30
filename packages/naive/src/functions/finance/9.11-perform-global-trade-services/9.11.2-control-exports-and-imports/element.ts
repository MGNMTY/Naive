import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_11 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent, ProductAdded, ShipmentBooked } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TradeScreening } from "../../../../records/types/trade-screening.record.ts";

const LicenceDecision = owed("licence", "decision", "a decision kind with no module yet", "whether an export or import needs a licence");
const TradeDestinationAdded = owed("trade-destination-added", "trigger", "an event with no module yet", "a new trade destination is added");

// APQC PCF 8.0, element 14091, name: "Control exports and imports"
// APQC PCF 8.0, element 14091, definition: "Overseeing and directing the flow of trade to/from the organization in order to ensure financial gains."
// Ours, printed from the slots below, name: "Make the decision about letting goods cross a border"
// Ours, printed from the slots below, definition: "Make the decision about letting goods cross a border, so that the choice about letting goods cross a border is made once, by the one who may make it, for reasons that can be read later. The question is stated by the whether an export or import needs a licence decision. What could be chosen is stated by the whether an export or import needs a licence decision. The options are judged by the obligation record. What is known about each option is stated by the product record, the supplier record and the trade screening record. Who may decide is stated by the decision rights record. What follows from it is stated by the whether an export or import needs a licence decision and the trade screening record. It starts when a product is added, a new trade destination is added or a shipment is booked. It reads the product, supplier, obligation and customer account records. It is held to the decision rights record. The finance agent performs it. It writes the trade screening record. It records the whether an export or import needs a licence decision."
export const e9_11_2: Element = {
  id: "9.11.2", level: 3, parent: E9_11,
  pcf_id: 14091,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: TradeScreening, words: "letting goods cross a border" }, {
    question: proposed({ decision: LicenceDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: LicenceDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: Supplier }, { record: TradeScreening }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: LicenceDecision }, { record: TradeScreening }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TradeScreening, type: "stored", place: "inside" },
    { record: LicenceDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductAdded },
    { kind: "event", ref: TradeDestinationAdded },
    { kind: "event", ref: ShipmentBooked },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure financial gains", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
