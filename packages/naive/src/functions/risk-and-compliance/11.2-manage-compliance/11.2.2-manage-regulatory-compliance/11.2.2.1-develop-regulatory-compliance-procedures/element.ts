import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2, E11_2_2_6 } from "../../../handles.ts";
import { ObligationsDueComputation, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 16464, name: "Develop regulatory compliance procedures"
// APQC PCF 8.0, element 16464, definition: "Developing procedures and methodologies to comply with relevant laws and regulations of an organization's obedience to laws, guidelines, strategies and stipulations related to business."
// Ours, printed from the slots below, name: "Develop the process for meeting a legal duty"
// Ours, printed from the slots below, definition: "Develop the process for meeting a legal duty, so that meeting a legal duty comes out the same way each time, whoever does the work. What starts it is stated by the obligation record and obligations due, which activity 11.2.2.6 computes. What it takes in is stated by the obligation record and the policy record. The steps are stated by nothing, because a procedure is kept as a control, which holds what it is for and not its steps. The rules it is held to are stated by the obligation record and the policy record. What comes out is stated by the obligation record and the filing record. Whether it goes right is seen from the control test record. Who answers for it is stated by the obligation record and the control record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the obligation and policy records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the control record."
export const e11_2_2_1: Element = {
  id: "11.2.2.1", level: 4, parent: E11_2_2,
  pcf_id: 16464,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Obligation, words: "meeting a legal duty" }, {
    start: proposed([{ record: Obligation }, { computed: ObligationsDueComputation, from: E11_2_2_6 }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    steps: proposed({ none: "a procedure is kept as a control, which holds what it is for and not its steps" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
    watched: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Obligation }, { record: Control }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to comply with relevant laws and regulations of an organization 's obedience to laws , guidelines , strategies and stipulations related to business", DEFINITION_CUE, 0.73),
  arrows: derived(readersOfWhatItWrites),
};
