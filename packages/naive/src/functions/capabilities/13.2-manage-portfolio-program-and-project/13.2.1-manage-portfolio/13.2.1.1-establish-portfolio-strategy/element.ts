import { E13_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, LongTermStrategy, PortfolioStrategyDecision, PortfolioViewDocument } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 16402, name: "Establish portfolio strategy"
// APQC PCF 8.0, element 16402, definition: "Instituting the strategy for managing business portfolio. Create a systematic plan that defines the strategy for managing investments, holdings, products, businesses, and brands."
// Ours, printed from the slots below, name: "Set the strategy for which projects the business pays for"
// Ours, printed from the slots below, definition: "Set the strategy for which projects the business pays for, so that the separate choices about which projects the business pays for pull the same way. The goal it serves is stated by the long term strategy record and the goal record. What stands in the way is stated by nothing, because no record names what keeps the business from paying for the right projects. The approach chosen is stated by the portfolio strategy decision. What it chooses not to do is stated by the portfolio strategy decision. Why it should work is stated by the strategic initiative record. Whether it works is seen from the portfolio view record. It is settled, and changed, only by the decision rights record. It starts when Strategy selects a strategic initiative and asks to start it, a project is proposed or the portfolio review falls due. It reads the strategic initiative, goal and budget records. It is held to the decision rights and long term strategy records. The founder performs it. It writes the metric and request records. It records the portfolio strategy decision."
export const e13_2_1_1: Element = {
  id: "13.2.1.1", level: 4, parent: E13_2_1,
  pcf_id: 16402,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: PortfolioStrategyDecision, words: "which projects the business pays for" }, {
    end: proposed([{ record: LongTermStrategy }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record names what keeps the business from paying for the right projects" }, TEMPLATE_DRAFT),
    approach: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    progress: proposed({ record: PortfolioViewDocument }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: PortfolioStrategyDecision, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_2_1 },
    { ref: LongTermStrategy, source: E13_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
