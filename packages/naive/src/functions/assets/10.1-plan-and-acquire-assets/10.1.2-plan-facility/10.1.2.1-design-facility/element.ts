import { E10_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, PropertyStrategy } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { WorkplaceLayout } from "../../../../../records/types/workplace-layout.record.ts";

// APQC PCF 8.0, element 10958, name: "Design facility"
// APQC PCF 8.0, element 10958, definition: "Preparing and analyzing different designs for a facility in order to finalize which design will be the most suitable option."
// Ours, printed from the slots below, name: "Write each requirement of the space the team and its equipment need"
// Ours, printed from the slots below, definition: "Write each requirement of the space the team and its equipment need, so that whoever makes the space the team and its equipment need, and whoever checks it, mean the same thing by done. What must hold is stated by the property strategy record. Where it comes from is stated by the team plan record. What must meet it is stated by the property option record. By when it must hold is stated by the team plan record. That it holds is shown by the property option record. It is changed or dropped only by the decision rights record. It starts when the build, buy or lease decision chooses a space or the team outgrows the current space. It reads the property strategy and team plan records. It is held to the decision rights record. The assets agent performs it. It writes the property strategy and workplace layout records."
export const e10_1_2_1: Element = {
  id: "10.1.2.1", level: 4, parent: E10_1_2,
  pcf_id: 10958,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: PropertyStrategy, words: "the space the team and its equipment need" }, {
    must_hold: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    met_by: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    due: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: WorkplaceLayout, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("finalize which design will be the most suitable option", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
