import { E7_1_2_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 21642, name: "Partner with the business to execute workforce plan"
// APQC PCF 8.0, element 21642, definition: "Collaborating with business leaders to translate workforce plans into actionable initiatives and to support execution of agreed workforce actions."
// Ours, printed from the slots below, name: "Carry out each change to a unit's staffing"
// Ours, printed from the slots below, definition: "Carry out each change to a unit's staffing, so that a unit's staffing is altered on purpose, and what depended on the old way still works. What is altered is stated by the team plan record and the org unit record. Why it is made is stated by the team plan record. Whom and what it touches is stated by the org unit record. What could go wrong is stated by nothing, because no record says what could go wrong when the staffing of a unit changes. How it is undone is stated by nothing, because no record says how a change of staffing is undone. It is approved only by the decision rights record. That it took hold is shown by the people record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan and org unit records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_4: Element = {
  id: "7.1.2.1.4", level: 5, parent: E7_1_2_1,
  pcf_id: 21642,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: OrgUnit, words: "a unit's staffing" }, {
    from_to: proposed([{ record: TeamPlan }, { record: OrgUnit }], TEMPLATE_DRAFT),
    reason: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    touches: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when the staffing of a unit changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change of staffing is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: OrgUnit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support execution of agreed workforce actions", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
