import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { OrganizationalDesignDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_5 } from "../../../handles.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10051, name: "Develop role activity diagrams to assess hand-off activity"
// APQC PCF 8.0, element 10051, definition: "Examining the constituent exercises and undertakings within a work-related position for the purpose of effective delegation. Deconstruct job-specific roles into activities and visualize the relations among them, with the objective of assigning responsibilities to the appropriate personnel."
// Ours, printed from the slots below, name: "Draw the process for handing work from one role to the next"
// Ours, printed from the slots below, definition: "Draw the process for handing work from one role to the next, so that handing work from one role to the next comes out the same way each time, whoever does the work. What starts it is stated by nothing, because no record says what makes one role hand its work to the next. What it takes in is stated by the team plan record. The steps are stated by the organizational design decision. The rules it is held to are stated by the delegation record. What comes out is stated by the organizational design decision. Whether it goes right is seen from nothing, because nothing measures how well work passes from role to role. Who answers for it is stated by the team plan record. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan record. It is held to the delegation record. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_3: Element = {
  id: "1.2.5.3", level: 4, parent: E1_2_5,
  pcf_id: 10051,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("draw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: TeamPlan, words: "handing work from one role to the next" }, {
    start: proposed({ none: "no record says what makes one role hand its work to the next" }, TEMPLATE_DRAFT),
    uses: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    steps: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    result: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    watched: proposed({ none: "nothing measures how well work passes from role to role" }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TeamPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E1_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess hand - off activity", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
