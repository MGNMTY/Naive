import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SourcingPolicyAndItsControlsControl } from "../../../../shared/owed.ts";
import { E4_2_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10289, name: "Certify and validate suppliers"
// APQC PCF 8.0, element 10289, definition: "Validating the supply sources, and provide certification as an official supplier."
// Ours, printed from the slots below, name: "Make the assessment of a chosen supplier the business has not yet approved"
// Ours, printed from the slots below, definition: "Make the assessment of a chosen supplier the business has not yet approved, so that whether a chosen supplier the business has not yet approved is good enough is known from evidence, and something is done about it. What is looked at is stated by the supplier record. It is held against the quality standard record and the policy record. The evidence is stated by the supplier record and the risk record. What was found is stated by the supplier record. Who judges is stated by the decision rights record. What is done about it is stated by the supplier record. It starts when a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship or logistics governance asks for a relationship. It reads the supplier, quality standard and risk records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the supplier record."
export const e4_2_3_2: Element = {
  id: "4.2.3.2", level: 4, parent: E4_2_3,
  pcf_id: 10289,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Supplier, words: "a chosen supplier the business has not yet approved" }, {
    of: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    against: proposed([{ record: QualityStandard }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Supplier }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_3 },
    { ref: DecisionRights, source: E4_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
