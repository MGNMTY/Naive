import { E8_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SolutionLifecycleDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20795, name: "Identify IT services/solutions"
// APQC PCF 8.0, element 20795, definition: "Identifying processes and supporting procedures that are performed by an organization to design, plan, deliver, operate, and control information technology services/solutions offered to customers."
// Ours, printed from the slots below, name: "Gather the information about each software solution in use"
// Ours, printed from the slots below, definition: "Gather the information about each software solution in use, so that anyone who may see it can rely on what is on record about each software solution in use. What it says is stated by the product record and the connection record. Where it comes from is stated by the configuration item record. What it is used for is stated by the solution lifecycle decision. That it is right is shown by nothing, because no check compares this list with the software people really use. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, product capability, connection, service and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the service record. It records the solution lifecycle decision."
export const e8_5_2_2: Element = {
  id: "8.5.2.2", level: 4, parent: E8_5_2,
  pcf_id: 20795,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Connection, words: "each software solution in use" }, {
    holds: proposed([{ record: Product }, { record: Connection }], TEMPLATE_DRAFT),
    source: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    used_for: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no check compares this list with the software people really use" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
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
