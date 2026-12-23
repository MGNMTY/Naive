import { E8_5_5_1, E8_5_5_1_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20821, name: "Perform IT service/solution remediation"
// APQC PCF 8.0, element 20821, definition: "Administering the efforts and activities for IT service/solution remediation. This process element requires the organization to create plans for corrective action in collaboration with government agencies and pertinent professional services agencies which specialize in remediation efforts relevant to the organization's service/solution. Additionally, the organization needs to consult experts to validate the plan, determine resources allocation, resolve any legal concerns, and formulate a company- wide policy for IT service/solution remediation."
// Ours, printed from the slots below, name: "Repair each issue with software already in use"
// Ours, printed from the slots below, definition: "Repair each issue with software already in use, so that what has gone wrong with software already in use is put right, and does not come back. What went wrong is stated by the bug record and the support case record. Whom it harms, and how badly, is stated by the bug record and the support case record. Why it happened is stated by the support case record. What puts it right is stated by a change request that task 8.5.5.1.3 raises. Who answers for it is stated by nothing, because a bug names no one who answers for it. That it is over is shown by the bug record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_3: Element = {
  id: "8.5.5.1.3", level: 5, parent: E8_5_5_1,
  pcf_id: 20821,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("repair", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Bug, words: "software already in use" }, {
    what: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_3 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "a bug names no one who answers for it" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
