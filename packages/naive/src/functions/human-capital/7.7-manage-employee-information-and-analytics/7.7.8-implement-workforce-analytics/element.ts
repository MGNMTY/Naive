import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_5, E13_4_1, E13_7_1, E13_7_3, E13_8_10 } from "../../../capabilities/handles.ts";
import { E9_1_2 } from "../../../finance/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5_3, E7_7, E7_7_1, E7_7_7_5, E7_7_8_2, E7_7_8_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { HumanCapitalAgent, SendInsightsRequest, WorkforceAnalysis, WorkforceAnalysisComputation, WorkforceInsights, WorkforceInsightsComputation } from "../../../shared/owed.ts";
import { E1_1_5, E1_2_5, E1_2_7, E1_3_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";

const WorkforceAnalysisDesignAccepted = owed("workforce-analysis-design-accepted", "trigger", "an event with no module yet", "a workforce analysis design is accepted");

// APQC PCF 8.0, element 21447, name: "Implement workforce analytics"
// APQC PCF 8.0, element 21447, definition: "Transform, develop, and communicate workforce data into analytics in support of organizational requirements."
// Ours, printed from the slots below, name: "Draw out and share the knowledge about the workforce"
// Ours, printed from the slots below, definition: "Draw out and share the knowledge about the workforce, so that what was learned about the workforce is used by those who were not there. What was learned is stated by workforce insights, which activity 7.7.8.2 computes. That it is so is shown by workforce analysis, which activity 7.7.7.5 computes. When it applies is stated by nothing, because no record says when a finding about the workforce applies. Who knows it is stated by nothing, because no record says who knows what was found. Others find it through a request to send insights that activity 7.7.8.3 raises. When it stops being true is stated by nothing, because no record says when a finding about the workforce stops being true. It starts when a workforce analysis design is accepted. It reads the workforce analysis and people records. It is held to the publication policy record. The human capital agent performs it. It raises a request to send insights. It computes workforce insights."
export const e7_7_8: Element = {
  id: "7.7.8", level: 3, parent: E7_7,
  pcf_id: 21447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("draw out and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: WorkforceInsightsComputation, words: "the workforce" }, {
    learned: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_5 }, TEMPLATE_DRAFT),
    applies: proposed({ none: "no record says when a finding about the workforce applies" }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record says who knows what was found" }, TEMPLATE_DRAFT),
    reached: proposed({ request: SendInsightsRequest, raised_by: E7_7_8_3 }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a finding about the workforce stops being true" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation },
    { record: SendInsightsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: WorkforceAnalysisDesignAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E1_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_5_3,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
