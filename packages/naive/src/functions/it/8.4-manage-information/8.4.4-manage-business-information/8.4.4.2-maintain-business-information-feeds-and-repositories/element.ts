import { E8_4_4, E8_4_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InformationHealth, InformationHealthComputation, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 20781, name: "Maintain business information feeds and repositories"
// APQC PCF 8.0, element 20781, definition: "Maintain information feedstock along with IT hardware and software needed for storage, access, and retrieval of business information."
// Ours, printed from the slots below, name: "Maintain the system for bringing outside data in and storing it"
// Ours, printed from the slots below, definition: "Maintain the system for bringing outside data in and storing it, so that those who rely on bringing outside data in and storing it can count on it to work, and know what happens when it does not. What it does for its users is stated by the connection record. What it is made of is stated by the connection record and the knowledge sources record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from information health, which activity 8.4.4.2 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when a sync cadence passes or a connection fails. It reads the connection, knowledge sources, venture data model and configuration item records. The IT agent performs it. It writes the connection record. It computes information health."
export const e8_4_4_2: Element = {
  id: "8.4.4.2", level: 4, parent: E8_4_4,
  pcf_id: 20781,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "bringing outside data in and storing it" }, {
    does: proposed({ record: Connection }, TEMPLATE_DRAFT),
    parts: proposed([{ record: Connection }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ computed: InformationHealthComputation, from: E8_4_4_2 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation },
    { record: Connection, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
