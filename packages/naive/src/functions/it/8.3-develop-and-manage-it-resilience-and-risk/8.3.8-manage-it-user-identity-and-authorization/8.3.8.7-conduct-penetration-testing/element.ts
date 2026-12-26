import { E8_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { PenetrationTest } from "../../../../../records/types/penetration-test.record.ts";

// APQC PCF 8.0, element 20763, name: "Conduct penetration testing"
// APQC PCF 8.0, element 20763, definition: "Conduct penetration testing (pen test) through an authorized stimulated attack to identify security weakness in an IT environment by evaluating the system or network with various harmful techniques."
// Ours, printed from the slots below, name: "Carry out the assessment of the strength of company systems against a staged attack"
// Ours, printed from the slots below, definition: "Carry out the assessment of the strength of company systems against a staged attack, so that whether the strength of company systems against a staged attack is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record and the permission record. It is held against the control record. The evidence is stated by the control test record. What was found is stated by the control test record. Who judges is stated by the control test record. What is done about it is stated by the corrective action record. It starts when the permission record is written. It reads the connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the penetration test record."
export const e8_3_8_7: Element = {
  id: "8.3.8.7", level: 4, parent: E8_3_8,
  pcf_id: 20763,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ControlTest, words: "the strength of company systems against a staged attack" }, {
    of: proposed([{ record: Connection }, { record: Permission }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PenetrationTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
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
