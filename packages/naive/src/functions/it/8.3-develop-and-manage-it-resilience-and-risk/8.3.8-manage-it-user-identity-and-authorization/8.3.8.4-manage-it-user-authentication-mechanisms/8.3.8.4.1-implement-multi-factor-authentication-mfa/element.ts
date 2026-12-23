import { E8_3_8_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../../shared/owed.ts";
import { Connection } from "../../../../../../records/types/connection.record.ts";
import { Control } from "../../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 21691, name: "Implement multi-factor authentication (MFA)"
// APQC PCF 8.0, element 21691, definition: "Adopting MFA to ensure secure user authentication across all systems."
// Ours, printed from the slots below, name: "Add each requirement of a sign-in that asks for a password and a second proof"
// Ours, printed from the slots below, definition: "Add each requirement of a sign-in that asks for a password and a second proof, so that whoever makes a sign-in that asks for a password and a second proof, and whoever checks it, mean the same thing by done. What must hold is stated by nothing, because the permission record has no field yet for how a person must sign in. Where it comes from is stated by the policy record and the control record. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because no record says by when each system must ask for a second proof. That it holds is shown by nothing, because nothing records yet that a second proof was asked for. It is changed or dropped only by the decision rights record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_4_1: Element = {
  id: "8.3.8.4.1", level: 5, parent: E8_3_8_4,
  pcf_id: 21691,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("add", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Permission, words: "a sign-in that asks for a password and a second proof" }, {
    must_hold: proposed({ none: "the permission record has no field yet for how a person must sign in" }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when each system must ask for a second proof" }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing records yet that a second proof was asked for" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure secure user authentication across all systems", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
