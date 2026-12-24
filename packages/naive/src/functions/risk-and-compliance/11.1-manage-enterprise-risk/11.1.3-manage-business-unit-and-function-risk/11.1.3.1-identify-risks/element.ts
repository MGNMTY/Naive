import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2_2, E11_1_3 } from "../../../handles.ts";
import { ExpectedLossComputation, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16456, name: "Identify risks"
// APQC PCF 8.0, element 16456, definition: "Developing a timely and continuous process to identify activities that might hinder a project's goals."
// Ours, printed from the slots below, name: "Identify each risk to a function's own processes and records"
// Ours, printed from the slots below, definition: "Identify each risk to a function's own processes and records, so that what could harm a function's own processes and records is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the process record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_1: Element = {
  id: "11.1.3.1", level: 4, parent: E11_1_3,
  pcf_id: 16456,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "a function's own processes and records" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify activities that might hinder a project 's goals", DEFINITION_CUE, 0.72),
  arrows: derived(readersOfWhatItWrites),
};
