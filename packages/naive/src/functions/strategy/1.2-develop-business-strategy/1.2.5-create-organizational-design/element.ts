import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { OrganizationStructure } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { LongTermStrategy, LongTermStrategyChanged, OrganizationalDesignDecision, StrategyAgent, TeamPlanRequest } from "../../../shared/owed.ts";
import { E1_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { ValidationTeam } from "../../../../records/types/validation-team.record.ts";

const TeamPlanShortOfGoals = owed("team-plan-short-of-goals", "trigger", "an event with no module yet", "the team plan no longer covers the goals");

// APQC PCF 8.0, element 10041, name: "Create organizational design"
// APQC PCF 8.0, element 10041, definition: "Formulating a design for the organization's resources that allows it to meet its objectives. Develop a new framework for molding the organization's various processes into a coherent and seamless whole."
// Ours, printed from the slots below, name: "Design the organization structure for the whole business"
// Ours, printed from the slots below, definition: "Design the organization structure for the whole business, so that everyone in the whole business knows whom they work with, who decides and where to turn. The groups are stated by the organizational design decision and the org unit record. Who answers to whom is stated by the org unit record. The roles in each group are stated by the team plan record. How the groups work together is stated by the organizational design decision. It is settled, and changed, only by the delegation record and the decision rights record. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, validation team, goal and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision. It raises a team plan request."
export const e1_2_5: Element = {
  id: "1.2.5", level: 3, parent: E1_2,
  pcf_id: 10041,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: OrgUnit, words: "the whole business" }, {
    units: proposed([{ decision: OrganizationalDesignDecision }, { record: OrgUnit }], TEMPLATE_DRAFT),
    lines: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    roles: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    together: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OrganizationalDesignDecision, type: "stored", place: "inside" },
    { record: TeamPlanRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: ValidationTeam, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LongTermStrategyChanged },
    { kind: "event", ref: TeamPlanShortOfGoals },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet its objectives", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
