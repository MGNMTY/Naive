import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../handles.ts";
import { RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { RuleWatch } from "../../../../../records/types/rule-watch.record.ts";

// APQC PCF 8.0, element 16466, name: "Monitor the regulatory environment for changing or emerging regulations"
// APQC PCF 8.0, element 16466, definition: "Analyzing and overseeing the regulatory environment in order to spot any changing or emerging regulations. This process element calls upon the organization to monitor the regulatory environment for any new statutes, policies, and enactments issued by the respective government authorities or those which have been updated."
// Ours, printed from the slots below, name: "Monitor the business environment in new and changed regulations"
// Ours, printed from the slots below, definition: "Monitor the business environment in new and changed regulations, so that the business sees what in new and changed regulations can help or hinder its objectives, early enough to act on it. The conditions now are stated by the obligation record. Which way each condition moves is stated by nothing, because no record says which way a law or a regulation is moving. What each could do to the business is stated by the obligation record. What shows that it is so is stated by the obligation record. What the business does about it is stated by the obligation record. When it is read again is stated by nothing, because no record says when the regulations are read again. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the obligation record. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the rule watch and obligation records."
export const e11_2_2_3: Element = {
  id: "11.2.2.3", level: 4, parent: E11_2_2,
  pcf_id: 16466,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: Obligation, words: "new and changed regulations" }, {
    conditions: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    direction: proposed({ none: "no record says which way a law or a regulation is moving" }, TEMPLATE_DRAFT),
    effect: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    answer: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the regulations are read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RuleWatch, type: "stored", place: "inside" }, { record: Obligation, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
