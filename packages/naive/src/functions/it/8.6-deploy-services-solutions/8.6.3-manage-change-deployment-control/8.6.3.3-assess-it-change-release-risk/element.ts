import { E8_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20843, name: "Assess IT change/release risk"
// APQC PCF 8.0, element 20843, definition: "Evaluating for any kind of risks or threats which could be caused due to IT change/release deployment."
// Ours, printed from the slots below, name: "Assess each risk to the services a planned IT change touches"
// Ours, printed from the slots below, definition: "Assess each risk to the services a planned IT change touches, so that what could harm the services a planned IT change touches is answered before it happens. What could happen is stated by the change request record. What would cause it is stated by the bug record, the configuration item record and the connection record. Its likelihood is stated by nothing, because a change request gives one risk level and does not say how likely each thing is. What it would do is stated by the configuration item record. What is done about it is stated by the change request record. Who answers for it is stated by the service record. When it is looked at again is stated by nothing, because a change request has no date for looking at its risk again. It starts when a change is planned. It reads the change request, bug, configuration item and connection records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record."
export const e8_6_3_3: Element = {
  id: "8.6.3.3", level: 4, parent: E8_6_3,
  pcf_id: 20843,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: ChangeRequest, words: "the services a planned IT change touches" }, {
    event: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    source: proposed([{ record: Bug }, { record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    likelihood: proposed({ none: "a change request gives one risk level and does not say how likely each thing is" }, TEMPLATE_DRAFT),
    effect: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    review: proposed({ none: "a change request has no date for looking at its risk again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Bug, place: "inside" },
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
