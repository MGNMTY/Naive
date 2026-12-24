import { E8_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20841, name: "Asses IT change/release impact"
// APQC PCF 8.0, element 20841, definition: "Evaluating the impact of IT change/release on the business."
// Ours, printed from the slots below, name: "Make the assessment of the effect one planned IT change will have on the services in use"
// Ours, printed from the slots below, definition: "Make the assessment of the effect one planned IT change will have on the services in use, so that whether the effect one planned IT change will have on the services in use is good enough is known from evidence, and something is done about it. What is looked at is stated by the change request record. It is held against the service record. The evidence is stated by the configuration item record, the connection record and the product record. What was found is stated by the change request record. Who judges is stated by the team plan record. What is done about it is stated by the change request record. It starts when a change is planned. It reads the change request, product, service, configuration item and connection records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record."
export const e8_6_3_1: Element = {
  id: "8.6.3.1", level: 4, parent: E8_6_3,
  pcf_id: 20841,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ChangeRequest, words: "the effect one planned IT change will have on the services in use" }, {
    of: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    against: proposed({ record: Service }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
