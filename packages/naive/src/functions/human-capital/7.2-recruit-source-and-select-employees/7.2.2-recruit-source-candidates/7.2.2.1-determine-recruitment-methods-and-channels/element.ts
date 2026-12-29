import { E7_2_2, E7_2_2_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelYieldComputation, HumanCapitalAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10453, name: "Determine recruitment methods and channels"
// APQC PCF 8.0, element 10453, definition: "Defining the methods and channels for recruitments in order to maximize the amount of candidate availability. Use channels such as headhunting, job postings, job portals, networking websites, and media advertising. Choose from the various methods of recruitment such as internal/external third-party sourcing."
// Ours, printed from the slots below, name: "Make the decision about where and how to look for candidates"
// Ours, printed from the slots below, definition: "Make the decision about where and how to look for candidates, so that the choice about where and how to look for candidates is made once, by the one who may make it, for reasons that can be read later. The question is stated by the job requisition record. What could be chosen is stated by nothing, because no record lists the ways the business could look for candidates. The options are judged by the budget record and the stakeholder profile record. What is known about each option is stated by channel yield, which activity 7.2.2.6 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the job requisition record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the job requisition, stakeholder profile and budget records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It writes the job requisition record."
export const e7_2_2_1: Element = {
  id: "7.2.2.1", level: 4, parent: E7_2_2,
  pcf_id: 10453,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: JobRequisition, words: "where and how to look for candidates" }, {
    question: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists the ways the business could look for candidates" }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: JobRequisition, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
