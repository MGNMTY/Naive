import { E13_5_1, E13_5_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmStrategyDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11103, name: "Develop funding models"
// APQC PCF 8.0, element 11103, definition: "Analyze the organization's current approach to funding. Learn from the funding approaches of peer organizations. Evaluate the revenue potential and costs of those short-list funding models. Select funding models to implement."
// Ours, printed from the slots below, name: "Work out the budget for keeping and reusing what the business knows"
// Ours, printed from the slots below, definition: "Work out the budget for keeping and reusing what the business knows, so that what is spent on keeping and reusing what the business knows is decided before it is spent. What the money is for is stated by the KM strategy decision. How much is stated by a request request that activity 13.5.1.3 raises. The period it covers is stated by the budget record. What has been spent is seen from the spend register record. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when the KM strategy decision is taken. It reads the KM strategy record. It is held to the decision rights record. The capabilities agent performs it. It writes the decision record and request records."
export const e13_5_1_3: Element = {
  id: "13.5.1.3", level: 4, parent: E13_5_1,
  pcf_id: 11103,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.52), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: KnowledgeArticle, words: "keeping and reusing what the business knows" }, {
    for: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    amount: proposed({ request: Request, raised_by: E13_5_1_3 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: KmStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
