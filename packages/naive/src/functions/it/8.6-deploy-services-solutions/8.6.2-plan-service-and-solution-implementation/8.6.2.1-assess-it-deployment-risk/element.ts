import { E8_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20833, name: "Assess IT deployment risk"
// APQC PCF 8.0, element 20833, definition: "Accessing threats and potential failures related to the deployment of IT services/solutions."
// Ours, printed from the slots below, name: "Assess each risk to the work of putting an IT change into use"
// Ours, printed from the slots below, definition: "Assess each risk to the work of putting an IT change into use, so that what could harm the work of putting an IT change into use is answered before it happens. What could happen is stated by the change request record. What would cause it is stated by the configuration item record. Its likelihood is stated by nothing, because a change request gives one risk level and does not say how likely each thing is. What it would do is stated by the service record and the configuration item record. What is done about it is stated by the change request record. Who answers for it is stated by the service record. When it is looked at again is stated by nothing, because a change request has no date for looking at its risk again. It starts when a change is raised. It reads the change request, configuration item and service records. The IT agent performs it. It writes the change request record."
export const e8_6_2_1: Element = {
  id: "8.6.2.1", level: 4, parent: E8_6_2,
  pcf_id: 20833,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: ChangeRequest, words: "the work of putting an IT change into use" }, {
    event: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    source: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    likelihood: proposed({ none: "a change request gives one risk level and does not say how likely each thing is" }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    answer: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    review: proposed({ none: "a change request has no date for looking at its risk again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
