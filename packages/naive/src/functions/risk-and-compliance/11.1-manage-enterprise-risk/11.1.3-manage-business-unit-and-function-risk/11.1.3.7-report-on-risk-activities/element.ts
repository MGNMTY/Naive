import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2_2, E11_1_2_4, E11_1_3 } from "../../../handles.ts";
import { ExpectedLossComputation, RiskAndComplianceAgent, RiskRegisterDocumentDocument, RiskTreatmentDecision, RiskTreatmentStatusComputation } from "../../../../shared/owed.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16462, name: "Report on risk activities"
// APQC PCF 8.0, element 16462, definition: "Creating reports on risk activities, and communicating them to management. Prepare reports on the potential for adverse safety consequences."
// Ours, printed from the slots below, name: "Write the report on each function's work on its own risks"
// Ours, printed from the slots below, definition: "Write the report on each function's work on its own risks, so that its readers know how each function's work on its own risks stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the risk treatment decision. The period it covers is stated by nothing, because the risk register document shows the risks as they stand and names no period. What it says is stated by the risk register document record. Its figures come from the risk record, expected loss, which activity 11.1.2.2 computes and risk treatment status, which activity 11.1.2.4 computes. When it is due is stated by nothing, because no record says when this part of the register is due. Who stands behind it is stated by the artifact record. It starts when the risk record is written. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It compiles risk register document."
export const e11_1_3_7: Element = {
  id: "11.1.3.7", level: 4, parent: E11_1_3,
  pcf_id: 16462,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: RiskRegisterDocumentDocument, words: "each function's work on its own risks" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    period: proposed({ none: "the risk register document shows the risks as they stand and names no period" }, TEMPLATE_DRAFT),
    content: proposed({ record: RiskRegisterDocumentDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }, { computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when this part of the register is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
