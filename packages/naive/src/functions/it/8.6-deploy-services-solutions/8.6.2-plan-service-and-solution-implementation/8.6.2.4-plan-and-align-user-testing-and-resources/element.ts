import { E8_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { SystemTest } from "../../../../../records/types/system-test.record.ts";

// APQC PCF 8.0, element 20836, name: "Plan and align user testing and resources"
// APQC PCF 8.0, element 20836, definition: "Plan methodologies and align resources for user testing of IT deployment."
// Ours, printed from the slots below, name: "Make the plan for testing a planned IT change with the people who will use it"
// Ours, printed from the slots below, definition: "Make the plan for testing a planned IT change with the people who will use it, so that those who work on testing a planned IT change with the people who will use it reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record and the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request holds a window and no money or hours. What it takes for granted is stated by nothing, because no field of a change request says what its test relies on. Whether it is on course is seen from the software release record. It is approved only by the delegation record. It starts when a change is raised. It reads the change request, product and team plan records. The IT agent performs it. It writes the change request and system test records."
export const e8_6_2_4: Element = {
  id: "8.6.2.4", level: 4, parent: E8_6_2,
  pcf_id: 20836,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "testing a planned IT change with the people who will use it" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request holds a window and no money or hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no field of a change request says what its test relies on" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }, { record: SystemTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
