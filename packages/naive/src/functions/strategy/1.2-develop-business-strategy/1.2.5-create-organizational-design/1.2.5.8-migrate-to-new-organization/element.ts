import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { OrganizationalDesignDecision, StrategyAgent, TeamPlanRequest } from "../../../../shared/owed.ts";
import { E1_2_5 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10056, name: "Migrate to new organization"
// APQC PCF 8.0, element 10056, definition: "Embracing and ratifying a new organizational structure. (Assume the new framework to be the best fit through Assess the organizational implications of feasible alternatives [10055].)"
// Ours, printed from the slots below, name: "Ask for each change to the way the business is organized"
// Ours, printed from the slots below, definition: "Ask for each change to the way the business is organized, so that the way the business is organized is altered on purpose, and what depended on the old way still works. What is altered is stated by the organizational design decision and the team plan record. Why it is made is stated by the organizational design decision. Whom and what it touches is stated by the team plan record. What could go wrong is stated by nothing, because no record says what could go wrong in the move to the new organization. How it is undone is stated by nothing, because no record says how the business would go back to the old organization. It is approved only by the decision rights record. That it took hold is shown by the org unit record. It starts when the organizational design decision is taken. It reads the organizational design and team plan records. It is held to the delegation and decision rights records. The strategy agent performs it. It raises a team plan request."
export const e1_2_5_8: Element = {
  id: "1.2.5.8", level: 4, parent: E1_2_5,
  pcf_id: 10056,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: OrganizationalDesignDecision, words: "the way the business is organized" }, {
    from_to: proposed([{ decision: OrganizationalDesignDecision }, { record: TeamPlan }], TEMPLATE_DRAFT),
    reason: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    touches: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong in the move to the new organization" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how the business would go back to the old organization" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OrganizationalDesignDecision, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
