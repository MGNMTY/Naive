import { E8_4_4_1, E8_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InformationHealthComputation, ItAgent } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { ItCalendarEntry } from "../../../../../records/types/it-calendar-entry.record.ts";

// APQC PCF 8.0, element 20802, name: "Determine IT component integration requirements"
// APQC PCF 8.0, element 20802, definition: "Determining the requirements to integrate IT components such as hardware, software, database, telecommunication, and network."
// Ours, printed from the slots below, name: "Write each requirement of a link between two systems"
// Ours, printed from the slots below, definition: "Write each requirement of a link between two systems, so that whoever makes a link between two systems, and whoever checks it, mean the same thing by done. What must hold is stated by the connection record. Where it comes from is stated by the requirement record and the venture data model record. What must meet it is stated by the configuration item record and the connection record. By when it must hold is stated by the requirement record. That it holds is shown by information health, which activity 8.4.4.1 computes. It is changed or dropped only by the decision rights record. It starts when the requirement record is written or the configuration item record is written. It reads the requirement, configuration item, venture data model and connection records. It is held to the decision rights record. The IT agent performs it. It writes the connection and it calendar entry records."
export const e8_5_3_3: Element = {
  id: "8.5.3.3", level: 4, parent: E8_5_3,
  pcf_id: 20802,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.49), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "a link between two systems" }, {
    must_hold: proposed({ record: Connection }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }, { record: ItCalendarEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
