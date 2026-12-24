import { E7_7_7, E7_7_7_1, E7_7_7_3, E7_7_8_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, WorkforceAnalysis, WorkforceAnalysisComputation, WorkforceInsightsComputation } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";

// APQC PCF 8.0, element 21442, name: "Determine stakeholder requirements"
// APQC PCF 8.0, element 21442, definition: "Collect and manage requirements from various enterprise stakeholders about workforce analytics."
// Ours, printed from the slots below, name: "Gather each requirement of an analysis of the workforce"
// Ours, printed from the slots below, definition: "Gather each requirement of an analysis of the workforce, so that whoever makes an analysis of the workforce, and whoever checks it, mean the same thing by done. What must hold is stated by workforce analysis, which activity 7.7.7.1 computes. Where it comes from is stated by the goal record. What must meet it is stated by workforce analysis, which activity 7.7.7.3 computes. By when it must hold is stated by nothing, because no record says by when an analysis must be ready. That it holds is shown by workforce insights, which activity 7.7.8.2 computes. It is changed or dropped by nothing, because no record says who may drop a requirement of an analysis. It starts when a person asks a question the reports cannot answer. It reads the goal record. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_1: Element = {
  id: "7.7.7.1", level: 4, parent: E7_7_7,
  pcf_id: 21442,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: WorkforceAnalysisComputation, words: "an analysis of the workforce" }, {
    must_hold: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Goal }, TEMPLATE_DRAFT),
    met_by: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when an analysis must be ready" }, TEMPLATE_DRAFT),
    check: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may drop a requirement of an analysis" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Goal, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
