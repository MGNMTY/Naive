import { E7_5_1, E7_5_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, PayComparison, PayComparisonComputation } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10500, name: "Perform competitive analysis of benefits and rewards"
// APQC PCF 8.0, element 10500, definition: "Analyzing and evaluating the organization's benefits and rewards plan. Compare/Benchmark the benefits and employees plan with other organizations to adhere to industry standard practices."
// Ours, printed from the slots below, name: "Make the assessment of the business's pay and benefits beside those of other employers"
// Ours, printed from the slots below, definition: "Make the assessment of the business's pay and benefits beside those of other employers, so that whether the business's pay and benefits beside those of other employers is good enough is known from evidence, and something is done about it. What is looked at is stated by the compensation plan record. It is held against the benchmark comparison record. The evidence is stated by the benchmark comparison record. What was found is stated by pay comparison, which activity 7.5.1.3 computes. Who judges is stated by the decision rights record. What is done about it is stated by the compensation plan record. It starts when the compensation plan record is written. It reads the compensation plan record. It is held to the decision rights and delegation records. The human capital agent performs it. It computes pay comparison."
export const e7_5_1_3: Element = {
  id: "7.5.1.3", level: 4, parent: E7_5_1,
  pcf_id: 10500,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompensationPlan, words: "the business's pay and benefits beside those of other employers" }, {
    of: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    found: proposed({ computed: PayComparisonComputation, from: E7_5_1_3 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayComparison, type: "computed", place: "inside", by: PayComparisonComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: CompensationPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
