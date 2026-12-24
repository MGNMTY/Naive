import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, OrganizationalDesignDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_5 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10053, name: "Design the relationships between organizational units"
// APQC PCF 8.0, element 10053, definition: "Fleshing out the connections and dependencies among the various units of the organization. Delineate the relationship among business units or process frameworks within the organization, in terms of activities, synergies, and shared resources and responsibilities. Formalize relationships among business units so that any mutual coherence is clearly understood and can be attended to."
// Ours, printed from the slots below, name: "Settle the design of the links between the groups in the business"
// Ours, printed from the slots below, definition: "Settle the design of the links between the groups in the business, so that whoever makes the links between the groups in the business knows what to make, and it does what it is for once made. What it must do is stated by the long term strategy record. Its parts, and how they fit, are stated by the organizational design decision. How it behaves in use is stated by the organizational design decision. What it must stay within is stated by the delegation record. Why this was chosen is stated by the organizational design decision. That it works is shown by nothing, because nothing shows how well the groups work together once the links are drawn. It is approved only by the decision rights record. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, goal and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_5: Element = {
  id: "1.2.5.5", level: 4, parent: E1_2_5,
  pcf_id: 10053,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: OrgUnit, words: "the links between the groups in the business" }, {
    does: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    limits: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    why: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ none: "nothing shows how well the groups work together once the links are drawn" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("any mutual coherence is clearly understood", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
