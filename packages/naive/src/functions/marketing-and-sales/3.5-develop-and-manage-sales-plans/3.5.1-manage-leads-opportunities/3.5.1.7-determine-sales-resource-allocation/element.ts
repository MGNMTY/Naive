import { E3_5_1, E3_5_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, Pipeline, PipelineComputation, SalesResourceAllocationDecision } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10209, name: "Determine sales resource allocation"
// APQC PCF 8.0, element 10209, definition: "Planning the distribution of personnel across various sales functions. Match the capabilities of individual employees with the skill sets needed for specific roles. Seek assistance from HR."
// Ours, printed from the slots below, name: "Make the decision about which sales each person works on"
// Ours, printed from the slots below, definition: "Make the decision about which sales each person works on, so that the choice about which sales each person works on is made once, by the one who may make it, for reasons that can be read later. The question is stated by pipeline, which activity 3.5.1.6 computes. What could be chosen is stated by the people record and the segment record. The options are judged by the goal record and the segment record. What is known about each option is stated by pipeline, which activity 3.5.1.6 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the sales resource allocation decision. It starts when the pipeline record is written or the opportunity record is written. It reads the pipeline, segment, goal, people and opportunity records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the decision record record. It records the sales resource allocation decision."
export const e3_5_1_7: Element = {
  id: "3.5.1.7", level: 4, parent: E3_5_1,
  pcf_id: 10209,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: E3_5_1, words: "which sales each person works on" }, {
    question: proposed({ computed: PipelineComputation, from: E3_5_1_6 }, TEMPLATE_DRAFT),
    options: proposed([{ record: People }, { record: Segment }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Segment }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: PipelineComputation, from: E3_5_1_6 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: SalesResourceAllocationDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Pipeline, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: Opportunity, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
