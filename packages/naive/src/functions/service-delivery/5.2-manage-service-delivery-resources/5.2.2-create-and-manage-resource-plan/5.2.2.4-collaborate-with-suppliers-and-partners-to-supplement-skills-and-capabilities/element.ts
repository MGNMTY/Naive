import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1_5, E5_2_2, E5_2_2_4 } from "../../../handles.ts";
import { CoverCapacityGapDecision, ServiceDeliveryAgent, SkillGap, SkillGapComputation, SubcontractRequest, SupplierContract } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20054, name: "Collaborate with suppliers and partners to supplement skills and capabilities"
// APQC PCF 8.0, element 20054, definition: "Understanding organizational need to enlist suppliers to provide resources for gaps in skills and capabilities. Identify where additional skills are needed and collaborate with third parties to fill those demands."
// Ours, printed from the slots below, name: "Raise each request for outside help with skills the team lacks"
// Ours, printed from the slots below, definition: "Raise each request for outside help with skills the team lacks, so that whoever asks for outside help with skills the team lacks gets a fair answer in time. Who asks is stated by a subcontract request that activity 5.2.2.4 raises. What is asked is stated by a subcontract request that activity 5.2.2.4 raises and skill gap, which activity 5.2.1.5 computes. What entitles them to it is stated by the cover capacity gap decision. Who may answer it is stated by the decision rights record. By when it is answered is stated by a subcontract request that activity 5.2.2.4 raises. The answer, and why, is stated by a subcontract request that activity 5.2.2.4 raises and the supplier contract record. It starts when the cover capacity gap decision is taken. It reads the cover capacity gap, skill gap and supplier records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a subcontract request."
export const e5_2_2_4: Element = {
  id: "5.2.2.4", level: 4, parent: E5_2_2,
  pcf_id: 20054,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Supplier, words: "outside help with skills the team lacks" }, {
    asker: proposed({ request: SubcontractRequest, raised_by: E5_2_2_4 }, TEMPLATE_DRAFT),
    asked: proposed([{ request: SubcontractRequest, raised_by: E5_2_2_4 }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    entitled: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ request: SubcontractRequest, raised_by: E5_2_2_4 }, TEMPLATE_DRAFT),
    answer: proposed([{ request: SubcontractRequest, raised_by: E5_2_2_4 }, { record: SupplierContract }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SubcontractRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CoverCapacityGapDecision, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to supplement skills and capabilities", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
