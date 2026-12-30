import { E10_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, PropertyStrategy } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10955, name: "Confirm alignment of property requirements with business strategy"
// APQC PCF 8.0, element 10955, definition: "Creating alignment between the requirement of properties and the overall business strategy. This process requires the organization to align the requirement of properties in accordance with its business strategies of the organization."
// Ours, printed from the slots below, name: "Confirm each requirement of a place to work that a goal calls for"
// Ours, printed from the slots below, definition: "Confirm each requirement of a place to work that a goal calls for, so that whoever makes a place to work that a goal calls for, and whoever checks it, mean the same thing by done. What must hold is stated by the property strategy record. Where it comes from is stated by the goal record, the strategic initiative record and the team plan record. What must meet it is stated by the property option record. By when it must hold is stated by the goal record and the strategic initiative record. That it holds is shown by the property option record. It is changed or dropped only by the decision rights record. It starts when a goal changes, a strategic initiative changes, the team plan changes or intake finds no position on space. It reads the goal, strategic initiative and team plan records. It is held to the decision rights, publication policy and venture phase records. The assets agent performs it. It writes the property strategy and request records."
export const e10_1_1_1: Element = {
  id: "10.1.1.1", level: 4, parent: E10_1_1,
  pcf_id: 10955,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: PropertyStrategy, words: "a place to work that a goal calls for" }, {
    must_hold: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: StrategicInitiative }, { record: TeamPlan }], TEMPLATE_DRAFT),
    met_by: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    due: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    check: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
