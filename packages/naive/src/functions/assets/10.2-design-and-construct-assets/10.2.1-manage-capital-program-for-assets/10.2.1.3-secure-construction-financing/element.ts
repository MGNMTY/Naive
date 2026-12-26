import { E10_2_1, E10_2_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalPlan, CapitalProjectDecision, FinancingDecision, Founder, SecureFinancingRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 19212, name: "Secure construction financing"
// APQC PCF 8.0, element 19212, definition: "Acquiring the loans needed to construct necessary assets."
// Ours, printed from the slots below, name: "Make the decision about how to pay for a large purchase or build that cash does not cover"
// Ours, printed from the slots below, definition: "Make the decision about how to pay for a large purchase or build that cash does not cover, so that the choice about how to pay for a large purchase or build that cash does not cover is made once, by the one who may make it, for reasons that can be read later. The question is stated by the capital plan record. What could be chosen is stated by the capital plan record. The options are judged by the budget record. What is known about each option is stated by the capital plan record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to secure financing that activity 10.2.1.3 raises. It starts when a goal changes, the team plan changes, a replacement request arrives from Maintain assets or Manage asset end-of-life or a period ends. It reads the capital plan and budget records. It is held to the decision rights and capital project records. The founder performs it. It writes the capital plan record. It records the financing decision. It raises a request to secure financing."
export const e10_2_1_3: Element = {
  id: "10.2.1.3", level: 4, parent: E10_2_1,
  pcf_id: 19212,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CapitalPlan, words: "how to pay for a large purchase or build that cash does not cover" }, {
    question: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    options: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Budget }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: CapitalPlan }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: SecureFinancingRequest, raised_by: E10_2_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CapitalPlan, type: "stored", place: "inside" },
    { record: FinancingDecision, type: "stored", place: "inside" },
    { record: SecureFinancingRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CapitalPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_2_1 },
    { ref: CapitalProjectDecision, source: E10_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
