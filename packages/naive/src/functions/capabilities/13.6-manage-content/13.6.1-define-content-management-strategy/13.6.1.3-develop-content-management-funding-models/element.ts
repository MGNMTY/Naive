import { E13_6_1, E13_6_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentStrategyDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21650, name: "Develop content management funding models"
// APQC PCF 8.0, element 21650, definition: "Defining funding approaches for content management activities, capabilities, and infrastructure to support sustainable operations, investment prioritization, and alignment with organizational objectives."
// Ours, printed from the slots below, name: "Work out the budget for writing, storing and looking after content"
// Ours, printed from the slots below, definition: "Work out the budget for writing, storing and looking after content, so that what is spent on writing, storing and looking after content is decided before it is spent. What the money is for is stated by the content strategy decision. How much is stated by a request request that activity 13.6.1.3 raises. The period it covers is stated by the budget record. What has been spent is seen from the spend register record. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when the content strategy decision is taken. It reads the content strategy record. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the decision record, project and request records."
export const e13_6_1_3: Element = {
  id: "13.6.1.3", level: 4, parent: E13_6_1,
  pcf_id: 21650,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: KnowledgeArticle, words: "writing, storing and looking after content" }, {
    for: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    amount: proposed({ request: Request, raised_by: E13_6_1_3 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: ContentStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support sustainable operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
