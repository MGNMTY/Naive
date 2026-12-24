import { E9_3_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 20604, name: "Publish accounting policies"
// APQC PCF 8.0, element 20604, definition: "Creating a written copy of agreed-upon procedures for preparing financial statements, and making them available to the public."
// Ours, printed from the slots below, name: "Publish the communication about the accounting rules everyone must follow"
// Ours, printed from the slots below, definition: "Publish the communication about the accounting rules everyone must follow, so that the people the accounting rules everyone must follow matters to know what they need to know, in time to use it. Whom it is for is stated by the policy record. What it says is stated by the policy record. In whose name it is sent is stated by the policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the control test record. It goes out only once approved by the decision rights record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems or the business changes its people. It reads the policy record. It is held to the decision rights record. The founder performs it. It writes the policy record."
export const e9_3_1_3: Element = {
  id: "9.3.1.3", level: 4, parent: E9_3_1,
  pcf_id: 20604,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CommunicationTemplate, { of: Policy, words: "the accounting rules everyone must follow" }, {
    audience: proposed({ record: Policy }, TEMPLATE_DRAFT),
    message: proposed({ record: Policy }, TEMPLATE_DRAFT),
    sender: proposed({ record: Policy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
