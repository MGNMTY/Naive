import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_1 } from "../../../handles.ts";
import { RiskAndComplianceAgent, RiskToolRequest } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16442, name: "Identify and implement enterprise risk management tools"
// APQC PCF 8.0, element 16442, definition: "Recognizing and implementing tools for managing risk. Identify and apply enterprise risk management tools. Leverage methods and processes to manage risks and opportunities associated with business objectives."
// Ours, printed from the slots below, name: "Choose the system for keeping the list of risks"
// Ours, printed from the slots below, definition: "Choose the system for keeping the list of risks, so that those who rely on keeping the list of risks can count on it to work, and know what happens when it does not. What it does for its users is stated by the policy record. What it is made of is stated by the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the connection record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the policy record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the policy record. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the policy record. It raises a risk tool request."
export const e11_1_1_3: Element = {
  id: "11.1.1.3", level: 4, parent: E11_1_1,
  pcf_id: 16442,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Risk, words: "keeping the list of risks" }, {
    does: proposed({ record: Policy }, TEMPLATE_DRAFT),
    parts: proposed({ record: Connection }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Connection }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: RiskToolRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
