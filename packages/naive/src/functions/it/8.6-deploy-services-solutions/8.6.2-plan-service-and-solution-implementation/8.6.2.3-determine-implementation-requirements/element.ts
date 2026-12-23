import { E8_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20835, name: "Determine implementation requirements"
// APQC PCF 8.0, element 20835, definition: "Determine requirements for implementation of IT deployment. Carry out a pre- implementation audit to assess the impact and use case. Gauge the possible vulnerabilities and impact the business operations during and after the implementation."
// Ours, printed from the slots below, name: "Determine each requirement of one planned IT change"
// Ours, printed from the slots below, definition: "Determine each requirement of one planned IT change, so that whoever makes one planned IT change, and whoever checks it, mean the same thing by done. What must hold is stated by the change request record. Where it comes from is stated by the product record and the service record. What must meet it is stated by the configuration item record. By when it must hold is stated by the change request record. That it holds is shown by the software release record. It is changed or dropped only by the delegation record. It starts when a change is raised. It reads the change request, product, configuration item and service records. The IT agent performs it. It writes the change request record."
export const e8_6_2_3: Element = {
  id: "8.6.2.3", level: 4, parent: E8_6_2,
  pcf_id: 20835,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ChangeRequest, words: "one planned IT change" }, {
    must_hold: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Product }, { record: Service }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    due: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess the impact and use case", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
