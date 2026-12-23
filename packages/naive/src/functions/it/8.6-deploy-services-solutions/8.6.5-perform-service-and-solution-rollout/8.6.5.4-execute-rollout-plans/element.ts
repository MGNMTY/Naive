import { E8_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20862, name: "Execute rollout plans"
// APQC PCF 8.0, element 20862, definition: "Executing a plan for introducing the IT services and solutions to the organization's end user base."
// Ours, printed from the slots below, name: "Carry out the plan for opening a release to one group of users after another"
// Ours, printed from the slots below, definition: "Carry out the plan for opening a release to one group of users after another, so that those who work on opening a release to one group of users after another reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record and the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because no budget is kept for a single rollout. What it takes for granted is stated by the change request record. Whether it is on course is seen from the software release record. It is approved only by the delegation record. It starts when a release is verified. It reads the change request and software release records. The IT agent performs it. It writes the software release record."
export const e8_6_5_4: Element = {
  id: "8.6.5.4", level: 4, parent: E8_6_5,
  pcf_id: 20862,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SoftwareRelease, words: "opening a release to one group of users after another" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no budget is kept for a single rollout" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    progress: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
