import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_1 } from "../../../handles.ts";
import { ConceptSelectionDecision, ProductsAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10075, name: "Specify development timing targets"
// APQC PCF 8.0, element 10075, definition: "Determining the individual and collective timeframe for realizing new/revised solutions. Create a schedule that clearly demarcates the timeframes designated for the development of every new solution and/or revising each of the existing ones. Create a timetable by setting deadlines for each step in overhauling the product/service portfolio."
// Ours, printed from the slots below, name: "Set the schedule for building the chosen products"
// Ours, printed from the slots below, definition: "Set the schedule for building the chosen products, so that everyone and everything building the chosen products needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the version scope record. When each item starts and ends is stated by the version scope record. Who and what each item needs is stated by the team plan record and the budget record. What must come before what is stated by nothing, because no record says which product must be finished before another can start. What gives way when two collide is stated by the version scope record. An item is moved only by the decision rights record. It starts when the product capability record is written or the concept selection decision is taken. It reads the version scope, product capability and concept selection records. It is held to the decision rights record. The products agent performs it. It writes the version scope record."
export const e2_1_1_5: Element = {
  id: "2.1.1.5", level: 4, parent: E2_1_1,
  pcf_id: 10075,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: VersionScope, words: "building the chosen products" }, {
    items: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    times: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    uses: proposed([{ record: TeamPlan }, { record: Budget }], TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which product must be finished before another can start" }, TEMPLATE_DRAFT),
    clash: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VersionScope, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ConceptSelectionDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
