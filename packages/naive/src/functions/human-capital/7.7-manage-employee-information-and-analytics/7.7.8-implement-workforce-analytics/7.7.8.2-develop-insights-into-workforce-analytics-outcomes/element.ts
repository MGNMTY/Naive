import { E7_7_8, E7_7_8_1, E7_7_8_2, E7_7_8_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, SendInsightsRequest, WorkforceAnalysis, WorkforceInsights, WorkforceInsightsComputation } from "../../../../shared/owed.ts";

// APQC PCF 8.0, element 21449, name: "Develop insights into workforce analytics outcomes"
// APQC PCF 8.0, element 21449, definition: "Synthesize insights from workforce analytics data"
// Ours, printed from the slots below, name: "Draw out the knowledge about what the figures on the workforce mean"
// Ours, printed from the slots below, definition: "Draw out the knowledge about what the figures on the workforce mean, so that what was learned about what the figures on the workforce mean is used by those who were not there. What was learned is stated by workforce insights, which activity 7.7.8.2 computes. That it is so is shown by workforce insights, which activity 7.7.8.1 computes. When it applies is stated by nothing, because no record says when such a finding applies. Who knows it is stated by nothing, because no record says who knows what the figures mean. Others find it through a request to send insights that activity 7.7.8.3 raises. When it stops being true is stated by nothing, because no record says when such a finding stops being true. It starts when a workforce analysis design is accepted. It reads the workforce analysis and workforce insights records. It is held to the publication policy record. The human capital agent performs it. It computes workforce insights."
export const e7_7_8_2: Element = {
  id: "7.7.8.2", level: 4, parent: E7_7_8,
  pcf_id: 21449,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("draw out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: WorkforceInsightsComputation, words: "what the figures on the workforce mean" }, {
    learned: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    applies: proposed({ none: "no record says when such a finding applies" }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record says who knows what the figures mean" }, TEMPLATE_DRAFT),
    reached: proposed({ request: SendInsightsRequest, raised_by: E7_7_8_3 }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when such a finding stops being true" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: WorkforceInsights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
