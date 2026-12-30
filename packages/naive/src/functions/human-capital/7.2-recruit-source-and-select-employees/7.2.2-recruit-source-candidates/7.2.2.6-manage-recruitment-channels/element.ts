import { E7_2_2, E7_2_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelYield, ChannelYieldComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 17048, name: "Manage recruitment channels"
// APQC PCF 8.0, element 17048, definition: "Establishing and maintaining internal and external channels for recruiting. Extract the best out of every recruitment channel. Manage all the processes related to all the sourcing channels including maintaining career pages on the organization website."
// Ours, printed from the slots below, name: "Track the performance of each place the business looks for candidates"
// Ours, printed from the slots below, definition: "Track the performance of each place the business looks for candidates, so that where each place the business looks for candidates falls short is seen while there is still time to act. What was expected is stated by the job requisition record. What happened is stated by the relationship record. How far apart the two are is channel yield, which activity 7.2.2.6 computes. Why they differ is stated by nothing, because no record says why a place brings few good candidates. What is done about it is stated by the job requisition record. It starts when the job requisition record is written or the relationship record is written. It reads the job requisition and relationship records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It computes channel yield."
export const e7_2_2_6: Element = {
  id: "7.2.2.6", level: 4, parent: E7_2_2,
  pcf_id: 17048,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: JobRequisition, words: "each place the business looks for candidates" }, {
    expected: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    happened: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a place brings few good candidates" }, TEMPLATE_DRAFT),
    answer: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChannelYield, type: "computed", place: "inside", by: ChannelYieldComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
