// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_11 } from "./handles.ts";
import { E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E6_4_2 } from "../../customer-service/pcf/handles.ts";
import { E11_1_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { ControlTemplate } from "../../metamodel/head-nouns.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TradeScreening } from "../../../records/types/trade-screening.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ScreeningMatchDecision = owed("screening-match", "decision", "a decision kind with no module yet", "how a sanctions screening match is settled");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerAdded = owed("customer-added", "trigger", "an event with no module yet", "a new customer is added");
const InvestorAdded = owed("investor-added", "trigger", "an event with no module yet", "a new investor is added");
const RestrictedPartyListUpdated = owed("restricted-party-list-updated", "trigger", "an event with no module yet", "a restricted party list is updated");
const ShipmentBooked = owed("shipment-booked", "trigger", "an event with no module yet", "a shipment is booked");
const SupplierAdded = owed("supplier-added", "trigger", "an event with no module yet", "a supplier is added");

// APQC PCF 8.0, element 14090, name: "Screen sanctioned party list"
// APQC PCF 8.0, element 14090, definition: "Evaluating the approved list of parties for engaging in international trade in order to ensure the safety of the organization's business transactions. Examine agents that have been granted legal rights to engage in global trade and their credentials."
// Ours, printed from the slots below, name: "Run the controls on trading with a person or company the law forbids"
// Ours, printed from the slots below, definition: "Run the controls on trading with a person or company the law forbids, so that a mistake or a fraud in trading with a person or company the law forbids is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the trade screening record. It is performed by the trade screening record. When it runs is stated by the control record. That it ran is shown by the trade screening record. What follows when it fails is stated by the how a sanctions screening match is settled decision. It starts when a new customer is added, a supplier is added, a new investor is added, a shipment is booked or a restricted party list is updated. It reads the supplier, relationship and customer account records. It is held to the decision rights record. The finance agent performs it. It writes the trade screening record. It records the how a sanctions screening match is settled decision."
export const e9_11_1: Element = {
  id: "9.11.1", level: 3, parent: E9_11,
  pcf_id: 14090,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: TradeScreening, words: "trading with a person or company the law forbids" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: TradeScreening }, TEMPLATE_DRAFT),
    by: proposed({ record: TradeScreening }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TradeScreening }, TEMPLATE_DRAFT),
    failed: proposed({ decision: ScreeningMatchDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TradeScreening, type: "stored", place: "inside" },
    { record: ScreeningMatchDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomerAdded },
    { kind: "event", ref: SupplierAdded },
    { kind: "event", ref: InvestorAdded },
    { kind: "event", ref: ShipmentBooked },
    { kind: "event", ref: RestrictedPartyListUpdated },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the safety of the organization 's business transactions", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E6_4_2,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
