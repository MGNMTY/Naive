import { E8_2_6_1, E8_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItDeliveryModelDecision, ItPortfolioValueComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20869, name: "Define IT service delivery portfolio"
// APQC PCF 8.0, element 20869, definition: "Creating and establishing a repository of IT service delivery offerings."
// Ours, printed from the slots below, name: "Define the portfolio of IT services the business delivers"
// Ours, printed from the slots below, definition: "Define the portfolio of IT services the business delivers, so that money and time go to the IT services the business delivers that serve the business best, and stop going to the rest. What is in it is stated by the service record. Each is judged by the goal record and it portfolio value, which activity 8.2.6.1 computes. How much each one gets is stated by the budget record and the spend register record. How the whole is balanced is stated by the IT delivery model decision. What leaves it, and why, is stated by the service record. Who decides is stated by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the service record. It is held to the decision rights record. The IT agent performs it. It records the IT delivery model decision."
export const e8_7_1_2: Element = {
  id: "8.7.1.2", level: 4, parent: E8_7_1,
  pcf_id: 20869,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Service, words: "IT services the business delivers" }, {
    members: proposed({ record: Service }, TEMPLATE_DRAFT),
    judged_by: proposed([{ record: Goal }, { computed: ItPortfolioValueComputation, from: E8_2_6_1 }], TEMPLATE_DRAFT),
    share: proposed([{ record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    balance: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    dropped: proposed({ record: Service }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItDeliveryModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Service, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
