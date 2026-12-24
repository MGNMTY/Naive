import { E7_7_7_5, E7_7_8, E7_7_8_1, E7_7_8_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, WorkforceAnalysis, WorkforceAnalysisComputation, WorkforceInsights, WorkforceInsightsComputation } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 21448, name: "Transform workforce analysis data"
// APQC PCF 8.0, element 21448, definition: "Logically and statistically validate collected or purchased data in support of analytics needs"
// Ours, printed from the slots below, name: "Check and prepare the information about the workforce, before it is analyzed"
// Ours, printed from the slots below, definition: "Check and prepare the information about the workforce, before it is analyzed, so that anyone who may see it can rely on what is on record about the workforce, before it is analyzed. What it says is stated by workforce insights, which activity 7.7.8.1 computes. Where it comes from is stated by workforce analysis, which activity 7.7.7.5 computes. What it is used for is stated by workforce insights, which activity 7.7.8.2 computes. That it is right is shown by workforce insights, which activity 7.7.8.1 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long prepared data is kept. It starts when a workforce analysis design is accepted. It reads the workforce analysis and people records. It is held to the publication policy record. The human capital agent performs it. It computes workforce insights."
export const e7_7_8_1: Element = {
  id: "7.7.8.1", level: 4, parent: E7_7_8,
  pcf_id: 21448,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("check and prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: WorkforceInsightsComputation, words: "the workforce, before it is analyzed" }, {
    holds: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    source: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_5 }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    correct: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long prepared data is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
