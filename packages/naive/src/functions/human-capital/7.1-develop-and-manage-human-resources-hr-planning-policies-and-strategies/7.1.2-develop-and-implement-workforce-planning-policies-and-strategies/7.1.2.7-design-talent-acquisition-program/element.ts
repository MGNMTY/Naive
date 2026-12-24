import { E7_1_2, E7_2_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelYieldComputation, Founder, StakeholderProfile, WorkforceProgramsDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 11623, name: "Design talent acquisition program"
// APQC PCF 8.0, element 11623, definition: "Developing a program to entice prospective resources to engage with the organization for a position of employment."
// Ours, printed from the slots below, name: "Design the program for attracting people to work for the business"
// Ours, printed from the slots below, definition: "Design the program for attracting people to work for the business, so that the separate work on attracting people to work for the business adds up to one lasting benefit. The benefit it serves is stated by the team plan record. The work it holds together is stated by the workforce programs decision. Who takes part is stated by the stakeholder profile record. The rules it runs by are stated by the workforce programs decision. The money it may use is stated by the budget record. Whether the benefit comes is seen from channel yield, which activity 7.2.2.6 computes. It is changed or ended only by the decision rights record. It starts when the team plan record is written. It reads the team plan and budget records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_7: Element = {
  id: "7.1.2.7", level: 4, parent: E7_1_2,
  pcf_id: 11623,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: StakeholderProfile, words: "attracting people to work for the business" }, {
    benefit: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    work: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    members: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    rules: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to entice prospective resources to engage with the organization for a position of employment", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
