import { E7_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";
import { EmploymentContract } from "../../../../../records/types/employment-contract.record.ts";
import { Relationship } from "../../../../../records/types/relationship.record.ts";

// APQC PCF 8.0, element 10464, name: "Negotiate offer"
// APQC PCF 8.0, element 10464, definition: "Negotiating an offer with selected candidates. Discuss the job offer with the candidate to ensure a mutual understanding."
// Ours, printed from the slots below, name: "Negotiate the agreement on the final terms of a job offer"
// Ours, printed from the slots below, definition: "Negotiate the agreement on the final terms of a job offer, so that each side knows what it promised about the final terms of a job offer, and can hold the other to it. Who is bound is stated by the employment contract record. What each side must do is stated by the employment contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the employment contract record. Whether it is kept is seen from nothing, because the terms are not in force until both sides sign them. What follows when it is not kept is stated by the employment contract record. It starts when a candidate is selected. It reads the employment contract, compensation plan, budget and ownership records. It is held to the decision rights and delegation records. The founder performs it. It writes the employment contract and relationship records."
export const e7_2_4_2: Element = {
  id: "7.2.4.2", level: 4, parent: E7_2_4,
  pcf_id: 10464,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: EmploymentContract, words: "the final terms of a job offer" }, {
    parties: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    promises: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    kept: proposed({ none: "the terms are not in force until both sides sign them" }, TEMPLATE_DRAFT),
    broken: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EmploymentContract, type: "stored", place: "inside" }, { record: Relationship, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EmploymentContract, place: "inside" },
    { record: CompensationPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_2_4 },
    { ref: Delegation, source: E7_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure a mutual understanding", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
