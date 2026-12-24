import { E8_5_5_1, E8_7_6_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent, OperationsHealthComputation } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../../records/types/connection.record.ts";
import { Incident } from "../../../../../../records/types/incident.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Service } from "../../../../../../records/types/service.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20822, name: "Manage service/solution operations"
// APQC PCF 8.0, element 20822, definition: "Understanding customer requirements. Managing services/solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Confirm the customer experience post- sale. Evaluate the performance of service/solution. Communicate the results to the management."
// Ours, printed from the slots below, name: "Run the system for customers' daily use of company software"
// Ours, printed from the slots below, definition: "Run the system for customers' daily use of company software, so that those who rely on customers' daily use of company software can count on it to work, and know what happens when it does not. What it does for its users is stated by the product record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record. Who uses it is stated by the service record and the support case record. How well it is working is seen from operations health, which activity 8.7.6.1 computes. What happens when it fails is stated by the incident record. Who answers for it is stated by the configuration item record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the support case, product and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_4: Element = {
  id: "8.5.5.1.4", level: 5, parent: E8_5_5_1,
  pcf_id: 20822,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: ConfigurationItem, words: "customers' daily use of company software" }, {
    does: proposed({ record: Product }, TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed([{ record: Service }, { record: SupportCase }], TEMPLATE_DRAFT),
    state: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
