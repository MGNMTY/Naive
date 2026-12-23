import { E8_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TechnologyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SolutionLifecycleDecision, TechnologyAssessment } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 20794, name: "Monitor and track emerging technology capabilities"
// APQC PCF 8.0, element 20794, definition: "Perform a systematic investigation to new and future technology capabilities for future upgrades."
// Ours, printed from the slots below, name: "Watch each technology open to company software"
// Ours, printed from the slots below, definition: "Watch each technology open to company software, so that company software keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the product capability record. How the product meets that need today is stated by the product record. How fast it changes is stated by the technology assessment record. What could replace it is stated by the technology assessment record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product capability and connection records. It is held to the decision rights record. The IT agent performs it. It records the solution lifecycle decision."
export const e8_5_2_1: Element = {
  id: "8.5.2.1", level: 4, parent: E8_5_2,
  pcf_id: 20794,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.34), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: ProductCapability, words: "company software" }, {
    need: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    today: proposed({ record: Product }, TEMPLATE_DRAFT),
    pace: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    replacement: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
