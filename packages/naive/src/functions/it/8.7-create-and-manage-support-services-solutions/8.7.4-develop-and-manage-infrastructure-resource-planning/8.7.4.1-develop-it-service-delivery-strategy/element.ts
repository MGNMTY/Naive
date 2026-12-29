import { E8_7_4, E8_7_4_1, E8_7_4_2, E8_7_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeAsked, InfrastructureCapacityComputation, ItAgent } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20889, name: "Develop IT service delivery strategy"
// APQC PCF 8.0, element 20889, definition: "Creating a strategy for delivering IT services and solutions. Establish the sourcing strategy. Establish the delivery process procedures and tools. Examine and choose the most effective methodologies and tools."
// Ours, printed from the slots below, name: "Develop the strategy for providing the IT infrastructure"
// Ours, printed from the slots below, definition: "Develop the strategy for providing the IT infrastructure, so that the separate choices about providing the IT infrastructure pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by infrastructure capacity, which activity 8.7.4.3 computes. The approach chosen is stated by a change request that activity 8.7.4.1 raises. What it chooses not to do is stated by nothing, because a change request says what will change and not what was ruled out. Why it should work is stated by the product record and the configuration item record. Whether it works is seen from infrastructure capacity, which activity 8.7.4.2 computes. It is settled, and changed, only by the decision rights record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the goal, product, configuration item and continuity plan records. It is held to the decision rights record. The IT agent performs it. It writes the decision record and request records. It raises a change request."
export const e8_7_4_1: Element = {
  id: "8.7.4.1", level: 4, parent: E8_7_4,
  pcf_id: 20889,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ConfigurationItem, words: "providing the IT infrastructure" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    approach: proposed({ request: ChangeAsked, raised_by: E8_7_4_1 }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "a change request says what will change and not what was ruled out" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Product }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    progress: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeAsked, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
