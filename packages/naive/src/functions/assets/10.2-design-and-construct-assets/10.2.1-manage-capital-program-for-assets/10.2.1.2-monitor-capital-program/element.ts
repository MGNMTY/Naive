import { E10_2_1, E10_2_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, CapitalPlan, CapitalProgramVariance, CapitalProgramVarianceComputation, MonthlyReviewDue } from "../../../../shared/owed.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 19211, name: "Monitor capital program"
// APQC PCF 8.0, element 19211, definition: "Monitoring plans on capital projects. Capital projects can be purchasing buildings, lands, etc."
// Ours, printed from the slots below, name: "Monitor the performance of spending on large purchases and builds"
// Ours, printed from the slots below, definition: "Monitor the performance of spending on large purchases and builds, so that where spending on large purchases and builds falls short is seen while there is still time to act. What was expected is stated by the capital plan record. What happened is stated by the spend register record. How far apart the two are is capital program variance, which activity 10.2.1.2 computes. Why they differ is stated by nothing, because no record says why the spending left the plan. What is done about it is stated by nothing, because no request or decision follows when the spending leaves the plan. It starts when the monthly review falls due. It reads the capital plan and spend register records. It is held to the decision rights and capital project records. The assets agent performs it. It computes capital program variance."
export const e10_2_1_2: Element = {
  id: "10.2.1.2", level: 4, parent: E10_2_1,
  pcf_id: 19211,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: CapitalPlan, words: "spending on large purchases and builds" }, {
    expected: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    happened: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    gap: proposed({ computed: CapitalProgramVarianceComputation, from: E10_2_1_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the spending left the plan" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no request or decision follows when the spending leaves the plan" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapitalProgramVariance, type: "computed", place: "inside", by: CapitalProgramVarianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: MonthlyReviewDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
