import { E13_1_1_4, E13_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, GovernanceApproachDecision, ProcessGovernanceReviewComputation } from "../../../../shared/owed.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16386, name: "Identify cross-functional processes"
// APQC PCF 8.0, element 16386, definition: "Recognizing the different functional areas working on the same project or goal."
// Ours, printed from the slots below, name: "Identify the process for work that several functions share"
// Ours, printed from the slots below, definition: "Identify the process for work that several functions share, so that work that several functions share comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the governance approach decision. What comes out is stated by the process record. Whether it goes right is seen from the process record and process governance review, which activity 13.1.1.4 computes. Who answers for it is stated by the process record. It starts when a need reaches a proposal, a person asks to retire an element or Improve processes finds an improvement that changes the framework. It reads the process record. It is held to the shipped element modules, membership test and decision rights records. The capabilities agent performs it. It writes the process record."
export const e13_1_2_2: Element = {
  id: "13.1.2.2", level: 4, parent: E13_1_2,
  pcf_id: 16386,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "work that several functions share" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed([{ record: Process }, { computed: ProcessGovernanceReviewComputation, from: E13_1_1_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
