import { E8_5_4_1, E8_5_4_1_7 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../../records/types/architecture-principle.record.ts";
import { ChangeRequest } from "../../../../../../records/types/change-request.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 20816, name: "Manage service/solution process exceptions"
// APQC PCF 8.0, element 20816, definition: "Identifying and resolving internal needs/inquiries for service/solution that cannot be resolved immediately. Research inquiries that require the need of exceptional solutions."
// Ours, printed from the slots below, name: "Settle each issue with building software that the usual steps cannot solve"
// Ours, printed from the slots below, definition: "Settle each issue with building software that the usual steps cannot solve, so that what has gone wrong with building software that the usual steps cannot solve is put right, and does not come back. What went wrong is stated by a change request that task 8.5.4.1.7 raises. Whom it harms, and how badly, is stated by the requirement record. Why it happened is stated by nothing, because no record says why the usual steps did not work. What puts it right is stated by a change request that task 8.5.4.1.7 raises. Who answers for it is stated by the requirement record. That it is over is shown by the change request record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, architecture principle and change records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_7: Element = {
  id: "8.5.4.1.7", level: 5, parent: E8_5_4_1,
  pcf_id: 20816,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ChangeRequest, words: "building software that the usual steps cannot solve" }, {
    what: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_7 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    cause: proposed({ none: "no record says why the usual steps did not work" }, TEMPLATE_DRAFT),
    fix: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
