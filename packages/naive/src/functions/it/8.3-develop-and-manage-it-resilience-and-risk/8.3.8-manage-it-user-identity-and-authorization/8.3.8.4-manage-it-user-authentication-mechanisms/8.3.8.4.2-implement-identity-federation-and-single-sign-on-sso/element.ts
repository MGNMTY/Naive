import { E8_3_8_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../../records/types/connection.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 21692, name: "Implement identity federation and single sign-on (SSO)"
// APQC PCF 8.0, element 21692, definition: "Integrating identity federation and SSO solutions to enhance user experience and security."
// Ours, printed from the slots below, name: "Set up the system for signing in once to reach every company tool"
// Ours, printed from the slots below, definition: "Set up the system for signing in once to reach every company tool, so that those who rely on signing in once to reach every company tool can count on it to work, and know what happens when it does not. What it does for its users is stated by the connection record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record. Who uses it is stated by the people record and the permission record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the configuration item record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_4_2: Element = {
  id: "8.3.8.4.2", level: 5, parent: E8_3_8_4,
  pcf_id: 21692,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "signing in once to reach every company tool" }, {
    does: proposed({ record: Connection }, TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed([{ record: People }, { record: Permission }], TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
