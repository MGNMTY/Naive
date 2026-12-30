import { E8_2_2, E8_2_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, PortfolioAdjustmentDecision, ResourcesRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20665, name: "Align IT resources to strategic priorities"
// APQC PCF 8.0, element 20665, definition: "Aligning physical IT resources like software, IT infrastructure, networks, and non- physical resources like technology expertise, to strategic objectives ranked by their importance in achieving the strategic goals."
// Ours, printed from the slots below, name: "Ask for the resources for the IT projects that come first"
// Ours, printed from the slots below, definition: "Ask for the resources for the IT projects that come first, so that the work of the IT projects that come first is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by a resources request that activity 8.2.2.5 raises. What is there is stated by the budget record and the team plan record. When it is needed is stated by the project record. Where it comes from is stated by a resources request that activity 8.2.2.5 raises. What it costs is stated by the project record and the spend register record. What happens when there is not enough is stated by the portfolio adjustment decision. It starts when the project record is written. It reads the project, budget and spend register records. It is held to the decision rights record. The IT agent performs it. It writes the ranking record. It raises a resources request."
export const e8_2_2_5: Element = {
  id: "8.2.2.5", level: 4, parent: E8_2_2,
  pcf_id: 20665,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Project, words: "the IT projects that come first" }, {
    what: proposed({ request: ResourcesRequest, raised_by: E8_2_2_5 }, TEMPLATE_DRAFT),
    have: proposed([{ record: Budget }, { record: TeamPlan }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed({ request: ResourcesRequest, raised_by: E8_2_2_5 }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: SpendRegister }], TEMPLATE_DRAFT),
    short: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ResourcesRequest, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
