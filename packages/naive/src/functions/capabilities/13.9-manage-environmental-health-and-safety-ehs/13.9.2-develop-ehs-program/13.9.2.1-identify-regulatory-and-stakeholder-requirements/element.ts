import { E13_9_2, E13_9_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsObligationsAndRisksRequest } from "../../../../shared/owed.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { SustainabilityTopic } from "../../../../../records/types/sustainability-topic.record.ts";

// APQC PCF 8.0, element 11188, name: "Identify regulatory and stakeholder requirements"
// APQC PCF 8.0, element 11188, definition: "Determining any protocols or standards to comply with, set by regulatory agencies or the organization's stakeholders. Closely examine all standards and matters of compliance relating to the environment, health, and safety."
// Ours, printed from the slots below, name: "Find the obligations on health, safety and the environment"
// Ours, printed from the slots below, definition: "Find the obligations on health, safety and the environment, so that the business does what it must about health, safety and the environment, and can show that it did. What must or must not be done is stated by an EHS obligations and risks request that activity 13.9.2.1 raises and the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the EHS impacts are known or an EHS event happens. It reads the obligation record. It is held to the decision rights record. The capabilities agent performs it. It writes the sustainability topic record. It raises an EHS obligations and risks request."
export const e13_9_2_1: Element = {
  id: "13.9.2.1", level: 4, parent: E13_9_2,
  pcf_id: 11188,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "health, safety and the environment" }, {
    says: proposed([{ request: EhsObligationsAndRisksRequest, raised_by: E13_9_2_1 }, { record: Obligation }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsObligationsAndRisksRequest, type: "stored", place: "inside" }, { record: SustainabilityTopic, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
