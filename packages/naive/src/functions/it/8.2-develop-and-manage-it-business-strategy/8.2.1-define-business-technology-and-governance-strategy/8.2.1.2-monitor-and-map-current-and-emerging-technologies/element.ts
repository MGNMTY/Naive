import { E8_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TechnologyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, TechnologyAssessment, TechnologyStrategyDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20655, name: "Monitor and map current and emerging technologies"
// APQC PCF 8.0, element 20655, definition: "Monitoring and evaluating existing and forthcoming technologies to meet the current and future growth plans for business operations."
// Ours, printed from the slots below, name: "Track each technology open to the business's own IT"
// Ours, printed from the slots below, definition: "Track each technology open to the business's own IT, so that the business's own IT keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the goal record. How the product meets that need today is stated by the connection record and the service record. How fast it changes is stated by the industry anatomy record. What could replace it is stated by the technology assessment record and the technology strategy decision. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the industry anatomy and connection records. It is held to the decision rights and venture phase records. The IT agent performs it. It records the technology strategy decision."
export const e8_2_1_2: Element = {
  id: "8.2.1.2", level: 4, parent: E8_2_1,
  pcf_id: 20655,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: Connection, words: "the business's own IT" }, {
    need: proposed({ record: Goal }, TEMPLATE_DRAFT),
    today: proposed([{ record: Connection }, { record: Service }], TEMPLATE_DRAFT),
    pace: proposed({ record: IndustryAnatomy }, TEMPLATE_DRAFT),
    replacement: proposed([{ record: TechnologyAssessment }, { decision: TechnologyStrategyDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
