import { E10_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, PropertySelectionDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { CostEstimate } from "../../../../../records/types/cost-estimate.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";

// APQC PCF 8.0, element 10959, name: "Analyze budget"
// APQC PCF 8.0, element 10959, definition: "Evaluating the feasibility of budgets prepared for the construction of facilities."
// Ours, printed from the slots below, name: "Work out the cost of each place on the shortlist"
// Ours, printed from the slots below, definition: "Work out the cost of each place on the shortlist, so that the business knows what each place on the shortlist really takes, and whether it is worth it. The amount is stated by the property option record. What makes it go up or down is stated by the property option record. What it buys is stated by the property option record. What it is charged to is stated by the budget record. What is done about it is stated by the property selection decision. It starts when the build, buy or lease decision chooses a space or the team outgrows the current space. It reads the property option, budget and lease records. It is held to the decision rights record. The assets agent performs it. It writes the property option and cost estimate records."
export const e10_1_2_2: Element = {
  id: "10.1.2.2", level: 4, parent: E10_1_2,
  pcf_id: 10959,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: PropertyOption, words: "each place on the shortlist" }, {
    amount: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    cause: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    buys: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ decision: PropertySelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: CostEstimate, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
