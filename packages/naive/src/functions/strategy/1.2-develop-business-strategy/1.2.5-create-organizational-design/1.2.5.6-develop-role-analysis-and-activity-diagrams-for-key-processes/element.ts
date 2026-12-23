import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { OrganizationalDesignDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_5 } from "../../../handles.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ValidationTeam } from "../../../../../records/types/validation-team.record.ts";

// APQC PCF 8.0, element 10054, name: "Develop role analysis and activity diagrams for key processes"
// APQC PCF 8.0, element 10054, definition: "Creating an understanding of the fit between job roles and organizational processes in order to properly place personnel. Deconstruct key processes into constituent activities and examine job-related roles. Take cues from Develop role activity diagrams to assess hand-off activity [10051]. Map appropriate positions against these important processes, which in turn expedite the deployment of staff members."
// Ours, printed from the slots below, name: "Define each role in the work that matters most"
// Ours, printed from the slots below, definition: "Define each role in the work that matters most, so that every part of the work that matters most has one holder who knows it is theirs. What its holder answers for is stated by the team plan record and the process record. What its holder may decide is stated by the team plan record and the delegation record. What its holder must be able to do is stated by the validation team record. Who holds it is stated by the team plan record. Who oversees it is stated by the org unit record. Who stands in is stated by nothing, because no record says who stands in when a holder is away. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan and validation team records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_6: Element = {
  id: "1.2.5.6", level: 4, parent: E1_2_5,
  pcf_id: 10054,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: Process, words: "the work that matters most" }, {
    does: proposed([{ record: TeamPlan }, { record: Process }], TEMPLATE_DRAFT),
    may: proposed([{ record: TeamPlan }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ record: ValidationTeam }, TEMPLATE_DRAFT),
    holder: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record says who stands in when a holder is away" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: ValidationTeam, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("properly place personnel", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
