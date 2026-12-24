import { E8_7_4, E8_7_4_2, E8_7_4_3, E8_7_4_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeAsked, InfrastructureCapacity, InfrastructureCapacityComputation, ItAgent } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20890, name: "Assess IT infrastructure business objectives"
// APQC PCF 8.0, element 20890, definition: "Assessing the goals and objectives of IT infrastructure and how it contributes to the overall business objectives."
// Ours, printed from the slots below, name: "Make the assessment of the fit between the IT infrastructure and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between the IT infrastructure and the business's goals, so that whether the fit between the IT infrastructure and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record. It is held against the goal record and the product record. The evidence is stated by infrastructure capacity, which activity 8.7.4.3 computes. What was found is stated by infrastructure capacity, which activity 8.7.4.2 computes. Who judges is stated by the team plan record. What is done about it is stated by a change request that activity 8.7.4.4 raises. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the goal and product records. It is held to the decision rights record. The IT agent performs it. It computes infrastructure capacity."
export const e8_7_4_2: Element = {
  id: "8.7.4.2", level: 4, parent: E8_7_4,
  pcf_id: 20890,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ConfigurationItem, words: "the fit between the IT infrastructure and the business's goals" }, {
    of: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Product }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    found: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InfrastructureCapacity, type: "computed", place: "inside", by: InfrastructureCapacityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
