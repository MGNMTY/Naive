import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_3, E5_2_3_2, E5_3_4 } from "../../../handles.ts";
import { ServiceDeliveryAgent, ServicePerformanceComputation, TrainingMaterialsRequest } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 12129, name: "Develop training materials"
// APQC PCF 8.0, element 12129, definition: "Developing materials necessary to provide comprehensive training for the skills or behavior needed to deliver services. This can be any number for formats such as classroom or computer based training."
// Ours, printed from the slots below, name: "Write down the knowledge about what trainees must know to deliver a service"
// Ours, printed from the slots below, definition: "Write down the knowledge about what trainees must know to deliver a service, so that what was learned about what trainees must know to deliver a service is used by those who were not there. What was learned is stated by the service offer record and the knowledge article record. That it is so is shown by service performance, which process 5.3.4 computes. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through a training materials request that activity 5.2.3.2 raises and the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer record. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a training materials request."
export const e5_2_3_2: Element = {
  id: "5.2.3.2", level: 4, parent: E5_2_3,
  pcf_id: 12129,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: ServiceOffer, words: "what trainees must know to deliver a service" }, {
    learned: proposed([{ record: ServiceOffer }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ request: TrainingMaterialsRequest, raised_by: E5_2_3_2 }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingMaterialsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceOffer, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide comprehensive training for the skills or behavior needed to deliver services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
