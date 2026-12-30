import { E13_4_4, E13_4_4_1, E13_4_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, LessonLearnedRequest, SustainedPerformance, SustainedPerformanceComputation } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";

// APQC PCF 8.0, element 11165, name: "Capture and reuse lessons learned from change process"
// APQC PCF 8.0, element 11165, definition: "Documenting and standardizing insights gleaned and the knowledge acquired from studying the change process already implemented. Create case studies/best practices guides from the process of implementing change. Include experienced personnel."
// Ours, printed from the slots below, name: "Pass on the knowledge about how a change was made and what it taught"
// Ours, printed from the slots below, definition: "Pass on the knowledge about how a change was made and what it taught, so that what was learned about how a change was made and what it taught is used by those who were not there. What was learned is stated by a lesson learned request that activity 13.4.4.2 raises and the postmortem record. That it is so is shown by sustained performance, which activity 13.4.4.1 computes. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when the sustained performance record is written. It reads the organizational change, change plan, sustained performance and postmortem records. The capabilities agent performs it. It raises a lesson learned request."
export const e13_4_4_2: Element = {
  id: "13.4.4.2", level: 4, parent: E13_4_4,
  pcf_id: 11165,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: LessonLearnedRequest, words: "how a change was made and what it taught" }, {
    learned: proposed([{ request: LessonLearnedRequest, raised_by: E13_4_4_2 }, { record: Postmortem }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LessonLearnedRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: SustainedPerformance, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
