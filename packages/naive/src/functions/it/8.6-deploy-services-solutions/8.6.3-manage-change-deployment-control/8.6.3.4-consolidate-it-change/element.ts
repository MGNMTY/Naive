import { E8_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { SystemTest } from "../../../../../records/types/system-test.record.ts";

// APQC PCF 8.0, element 20844, name: "Consolidate IT change"
// APQC PCF 8.0, element 20844, definition: "Integrate all forms of changes in IT in order to make more efficient use of resources and down time, and optimizing results."
// Ours, printed from the slots below, name: "Make the plan for one release that carries several IT changes"
// Ours, printed from the slots below, definition: "Make the plan for one release that carries several IT changes, so that those who work on one release that carries several IT changes reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change request record. The work that gets there is stated by the change request record. Who does each part is stated by the team plan record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request holds a window and no money or hours. What it takes for granted is stated by the service record. Whether it is on course is seen from the change request record. It is approved only by the delegation record. It starts when a change is planned. It reads the change request and service records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request and system test records."
export const e8_6_3_4: Element = {
  id: "8.6.3.4", level: 4, parent: E8_6_3,
  pcf_id: 20844,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "one release that carries several IT changes" }, {
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request holds a window and no money or hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Service }, TEMPLATE_DRAFT),
    progress: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }, { record: SystemTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("make more efficient use of resources", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
