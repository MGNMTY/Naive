import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { OutsourcingRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_1, E4_4_1_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10345, name: "Communicate outsourcing needs"
// APQC PCF 8.0, element 10345, definition: "Conveying outsourcing needs within the organization, with the objective of sourcing the assistance required. Define the portion of logistical activities that can be transferred to outside suppliers. Assess third-party agencies to carefully select the most appropriate agencies for outsourcing. Convey these needs to management or the appropriate authority."
// Ours, printed from the slots below, name: "Raise each request for an outside firm to store or move goods"
// Ours, printed from the slots below, definition: "Raise each request for an outside firm to store or move goods, so that whoever asks for an outside firm to store or move goods gets a fair answer in time. Who asks is stated by an outsourcing request that activity 4.4.1.3 raises. What is asked is stated by an outsourcing request that activity 4.4.1.3 raises. What entitles them to it is stated by the procurement plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the procurement plan record. The answer, and why, is stated by the supplier record. It starts when the procurement plan record is written. It reads the procurement plan and supplier records. It is held to the decision rights record. The supply chain agent performs it. It raises an outsourcing request."
export const e4_4_1_3: Element = {
  id: "4.4.1.3", level: 4, parent: E4_4_1,
  pcf_id: 10345,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Supplier, words: "an outside firm to store or move goods" }, {
    asker: proposed({ request: OutsourcingRequest, raised_by: E4_4_1_3 }, TEMPLATE_DRAFT),
    asked: proposed({ request: OutsourcingRequest, raised_by: E4_4_1_3 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OutsourcingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
