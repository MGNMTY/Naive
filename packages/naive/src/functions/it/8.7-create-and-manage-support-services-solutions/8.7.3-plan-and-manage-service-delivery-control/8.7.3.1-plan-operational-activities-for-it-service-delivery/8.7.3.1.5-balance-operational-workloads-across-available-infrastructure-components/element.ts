import { E8_7_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent, OperationsPlanDecision } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { Service } from "../../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20886, name: "Balance operational workloads across available infrastructure components"
// APQC PCF 8.0, element 20886, definition: "Balancing workloads of all the processes and services that are provisioned to their internal or external clients, across available components of IT infrastructure. No component should be over or under utilized with the workflow of the IT operations."
// Ours, printed from the slots below, name: "Balance the resources for running every IT service at once"
// Ours, printed from the slots below, definition: "Balance the resources for running every IT service at once, so that the work of running every IT service at once is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the service record. What is there is stated by the configuration item record. When it is needed is stated by the service record. Where it comes from is stated by the configuration item record and the supplier record. What it costs is stated by the spend register record. What happens when there is not enough is stated by the operations plan decision. It starts when a service becomes active. It reads the service and configuration item records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_5: Element = {
  id: "8.7.3.1.5", level: 5, parent: E8_7_3_1,
  pcf_id: 20886,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("balance", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ConfigurationItem, words: "running every IT service at once" }, {
    what: proposed({ record: Service }, TEMPLATE_DRAFT),
    have: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    when: proposed({ record: Service }, TEMPLATE_DRAFT),
    from: proposed([{ record: ConfigurationItem }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    short: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
