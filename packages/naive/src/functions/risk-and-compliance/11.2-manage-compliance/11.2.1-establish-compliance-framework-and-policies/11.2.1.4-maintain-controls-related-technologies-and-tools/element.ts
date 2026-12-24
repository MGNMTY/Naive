import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_1 } from "../../../handles.ts";
import { ControlsToolRequest, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";

// APQC PCF 8.0, element 14137, name: "Maintain controls-related technologies and tools"
// APQC PCF 8.0, element 14137, definition: "Managing technologies and tools related to the confidentiality, integrity, and availability of data in order to ensure the security of the organization's information. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Maintain the system for running and checking controls"
// Ours, printed from the slots below, definition: "Maintain the system for running and checking controls, so that those who rely on running and checking controls can count on it to work, and know what happens when it does not. What it does for its users is stated by the control record. What it is made of is stated by the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the control record and the connection record. How well it is working is seen from the connection record and the control test record. What happens when it fails is stated by the connection record. Who answers for it is stated by the control record. It starts when the risk policy is accepted, a new obligation must be reflected in a policy or an internal audit is due. It reads the control and connection records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the control record. It raises a controls tool request."
export const e11_2_1_4: Element = {
  id: "11.2.1.4", level: 4, parent: E11_2_1,
  pcf_id: 14137,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.66), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Control, words: "running and checking controls" }, {
    does: proposed({ record: Control }, TEMPLATE_DRAFT),
    parts: proposed({ record: Connection }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed([{ record: Control }, { record: Connection }], TEMPLATE_DRAFT),
    state: proposed([{ record: Connection }, { record: ControlTest }], TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: ControlsToolRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the security of the organization 's information", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
