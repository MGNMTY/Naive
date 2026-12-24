import { E13_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { DataModel } from "../../../../../records/types/data-model.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16390, name: "Model and document processes"
// APQC PCF 8.0, element 16390, definition: "Defining what a business entity does, who is responsible, to what standard a business process should be completed, and how the success of a business process can be determined. Identify processes, gather information gathering, interview participants, map processes, and perform analysis."
// Ours, printed from the slots below, name: "Write down the information about how each step of a process is done"
// Ours, printed from the slots below, definition: "Write down the information about how each step of a process is done, so that anyone who may see it can rely on what is on record about how each step of a process is done. What it says is stated by the process record. Where it comes from is stated by the process record and the knowledge article record. What it is used for is stated by the process record. That it is right is shown by the process record. Who may see and change it is stated by the data model record. How long it is kept is stated by nothing, because no record says how long an old version of a process is kept. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process and knowledge article records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_3_4: Element = {
  id: "13.1.3.4", level: 4, parent: E13_1_3,
  pcf_id: 16390,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Process, words: "how each step of a process is done" }, {
    holds: proposed({ record: Process }, TEMPLATE_DRAFT),
    source: proposed([{ record: Process }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Process }, TEMPLATE_DRAFT),
    correct: proposed({ record: Process }, TEMPLATE_DRAFT),
    access: proposed({ record: DataModel }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an old version of a process is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
