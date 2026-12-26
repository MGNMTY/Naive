import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1_2, E5_2_1_5, E5_2_2, E5_2_2_2, E5_2_2_4, E5_2_2_6 } from "../../../handles.ts";
import { CoverCapacityGapDecision, Founder, ResourcePlan, ResourcePlanComputation, ServiceDemand, ServiceDemandComputation, SkillGap, SkillGapComputation, StaffingAndShiftsRequest, SubcontractRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20053, name: "Match resource demand with capacity, skills, and capabilities"
// APQC PCF 8.0, element 20053, definition: "Matching demand with skills and capability. Enlisting suppliers and partners to help with demand when needed."
// Ours, printed from the slots below, name: "Make the decision about how to cover delivery work the team has no time or skills for"
// Ours, printed from the slots below, definition: "Make the decision about how to cover delivery work the team has no time or skills for, so that the choice about how to cover delivery work the team has no time or skills for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the cover capacity gap decision. What could be chosen is stated by the cover capacity gap decision. The options are judged by the budget record. What is known about each option is stated by resource plan, which activity 5.2.2.2 computes, service demand, which activity 5.2.1.2 computes and skill gap, which activity 5.2.1.5 computes. Who may decide is stated by the decision rights record. What follows from it is stated by a staffing and shifts request that activity 5.2.2.6 raises and a subcontract request that activity 5.2.2.4 raises. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the resource plan, service demand, skill gap and budget records. It is held to the decision rights record. The founder performs it. It writes the ranking record. It records the cover capacity gap decision. It computes resource plan."
export const e5_2_2_3: Element = {
  id: "5.2.2.3", level: 4, parent: E5_2_2,
  pcf_id: 20053,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.58), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: People, words: "how to cover delivery work the team has no time or skills for" }, {
    question: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Budget }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ResourcePlanComputation, from: E5_2_2_2 }, { computed: ServiceDemandComputation, from: E5_2_1_2 }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: StaffingAndShiftsRequest, raised_by: E5_2_2_6 }, { request: SubcontractRequest, raised_by: E5_2_2_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation },
    { record: CoverCapacityGapDecision, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ResourcePlan, place: "inside" },
    { record: ServiceDemand, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
