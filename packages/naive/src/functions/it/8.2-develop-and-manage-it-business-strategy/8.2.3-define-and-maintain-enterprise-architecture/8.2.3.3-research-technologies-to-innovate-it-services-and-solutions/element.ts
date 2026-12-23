import { E8_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, TechnologyAssessment } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";

// APQC PCF 8.0, element 20672, name: "Research technologies to innovate IT services and solutions"
// APQC PCF 8.0, element 20672, definition: "Systematically investigating and studying materials and sources relevant to the IT function. Reach meaningful insights and conclusions in the form of new ideas and innovation for delivering IT services and solutions."
// Ours, printed from the slots below, name: "Build up the knowledge about technologies that could make IT services better"
// Ours, printed from the slots below, definition: "Build up the knowledge about technologies that could make IT services better, so that what was learned about technologies that could make IT services better is used by those who were not there. What was learned is stated by the technology assessment record and the architecture principle record. That it is so is shown by the technology assessment record. When it applies is stated by the architecture principle record. Who knows it is stated by nothing, because no record says who did the research. Others find it through the architecture principle record. When it stops being true is stated by nothing, because no record says when a finding about a technology is out of date. It starts when a technology strategy is decided or a design asks for an exception to the architecture principles. It reads the architecture principle, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the architecture principle record."
export const e8_2_3_3: Element = {
  id: "8.2.3.3", level: 4, parent: E8_2_3,
  pcf_id: 20672,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("build up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: ArchitecturePrinciple, words: "technologies that could make IT services better" }, {
    learned: proposed([{ record: TechnologyAssessment }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    shown_by: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    applies: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record says who did the research" }, TEMPLATE_DRAFT),
    reached: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a finding about a technology is out of date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
