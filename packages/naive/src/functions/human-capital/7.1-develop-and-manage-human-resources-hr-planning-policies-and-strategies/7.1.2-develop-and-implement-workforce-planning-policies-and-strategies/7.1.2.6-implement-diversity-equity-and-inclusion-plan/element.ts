import { E7_1_2, E7_2_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelYieldComputation, HumanCapitalAgent, WorkforceProgramsDecision } from "../../../../shared/owed.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { InclusionPlan } from "../../../../../records/types/inclusion-plan.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 21433, name: "Implement diversity, equity, and inclusion plan"
// APQC PCF 8.0, element 21433, definition: "Execution of diversity, equity, and inclusion plans within an organization. Often called a DEI plan."
// Ours, printed from the slots below, name: "Run the process for putting the diversity plan into practice when hiring"
// Ours, printed from the slots below, definition: "Run the process for putting the diversity plan into practice when hiring, so that putting the diversity plan into practice when hiring comes out the same way each time, whoever does the work. What starts it is stated by the workforce programs decision. What it takes in is stated by the workforce programs decision and the job requisition record. The steps are stated by the inclusion plan record. The rules it is held to are stated by the workforce programs decision and the policy record. What comes out is stated by the job requisition record. Whether it goes right is seen from channel yield, which activity 7.2.2.6 computes. Who answers for it is stated by the inclusion plan record. It starts when the workforce programs decision is taken. It reads the job requisition and workforce programs records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the inclusion plan record."
export const e7_1_2_6: Element = {
  id: "7.1.2.6", level: 4, parent: E7_1_2,
  pcf_id: 21433,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: JobRequisition, words: "putting the diversity plan into practice when hiring" }, {
    start: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ decision: WorkforceProgramsDecision }, { record: JobRequisition }], TEMPLATE_DRAFT),
    steps: proposed({ record: InclusionPlan }, TEMPLATE_DRAFT),
    rules: proposed([{ decision: WorkforceProgramsDecision }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: InclusionPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: InclusionPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: WorkforceProgramsDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
