import { E7_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";
import { PerformanceReview } from "../../../../../records/types/performance-review.record.ts";

// APQC PCF 8.0, element 10503, name: "Reward and motivate employees"
// APQC PCF 8.0, element 10503, definition: "Rewarding and stimulating the performance efforts of employees. Create methods for motivating employees. Spur extrinsic and intrinsic motivation."
// Ours, printed from the slots below, name: "Give the compensation for work that stands out"
// Ours, printed from the slots below, definition: "Give the compensation for work that stands out, so that people are paid fairly and on time for work that stands out, in a way the business can afford. Who receives it is stated by the people record. What is given, and how much, is stated by the compensation plan record. What earns it is stated by the performance review record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when good work is recognized. It is approved only by the decision rights record. It starts when the compensation plan record is written. It reads the compensation plan and people records. It is held to the decision rights record. The founder performs it."
export const e7_5_1_6: Element = {
  id: "7.5.1.6", level: 4, parent: E7_5_1,
  pcf_id: 10503,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: People, words: "work that stands out" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    what: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    for: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when good work is recognized" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("recognition is said by a person, and the process's outputs list nothing for it"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
