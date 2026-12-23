import { E10_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, MaintenancePerformance, OnlyAPersonSetsATargetControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";

// APQC PCF 8.0, element 19251, name: "Define maintenance performance targets"
// APQC PCF 8.0, element 19251, definition: "Outlining what should be achieved through predictive indicators with regard to performing maintenance. This could include the length of time it takes to perform routine maintenance or how often unplanned maintenance feasibly occur."
// Ours, printed from the slots below, name: "Set each goal for the upkeep of assets"
// Ours, printed from the slots below, definition: "Set each goal for the upkeep of assets, so that everyone working on the upkeep of assets can tell what is meant to become true, and whether it has. What is true once it is met is stated by the maintenance plan record. The figure that shows it is stated by the maintenance plan record. The date it is meant for is stated by the maintenance plan record. Who answers for it is stated by the maintenance plan record. The larger goal it serves is stated by nothing, because a maintenance target names no larger goal. It is set, and changed, only by the decision rights record. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the maintenance plan and maintenance performance records. It is held to the rule that only a person sets a target. The founder performs it. It writes the maintenance plan record."
export const e10_3_2_6: Element = {
  id: "10.3.2.6", level: 4, parent: E10_3_2,
  pcf_id: 19251,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: MaintenancePlan, words: "the upkeep of assets" }, {
    true_when: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    measure: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    due: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    serves: proposed({ none: "a maintenance target names no larger goal" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MaintenancePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MaintenancePlan, place: "inside" },
    { record: MaintenancePerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: OnlyAPersonSetsATargetControl, source: E10_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
