import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_3 } from "../../../../handles.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 19973, name: "Identify impact on functional processes"
// APQC PCF 8.0, element 19973, definition: "Identifying the effect of customer experience through customer experience support structure on other functions of customer services related to customer."
// Ours, printed from the slots below, name: "Identify each change to the work other functions do for customers"
// Ours, printed from the slots below, definition: "Identify each change to the work other functions do for customers, so that the work other functions do for customers is altered on purpose, and what depended on the old way still works. What is altered is stated by the customer experience strategy record. Why it is made is stated by the customer experience strategy record. Whom and what it touches is stated by the customer experience strategy record and the process record. What could go wrong is stated by nothing, because no record says what could go wrong in the other functions. How it is undone is stated by nothing, because no record says how such a change is undone. It is approved only by the decision rights record. That it took hold is shown by the process record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy record. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_3_2: Element = {
  id: "1.2.8.3.2", level: 5, parent: E1_2_8_3,
  pcf_id: 19973,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "the work other functions do for customers" }, {
    from_to: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    reason: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    touches: proposed([{ record: CustomerExperienceStrategy }, { record: Process }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong in the other functions" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how such a change is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: CustomerExperienceStrategy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
