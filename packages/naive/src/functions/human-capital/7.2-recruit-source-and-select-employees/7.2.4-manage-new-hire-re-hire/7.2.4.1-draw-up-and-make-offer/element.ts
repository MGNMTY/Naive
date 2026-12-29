import { E7_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";
import { EmploymentContract } from "../../../../../records/types/employment-contract.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10463, name: "Draw up and make offer"
// APQC PCF 8.0, element 10463, definition: "Compiling job-related information for the selected candidates in order to make up a job. Include information about the job description, reporting relationship, salary, bonus potential, benefits, and vacation allotment."
// Ours, printed from the slots below, name: "Draw up the agreement on the job a chosen candidate is offered"
// Ours, printed from the slots below, definition: "Draw up the agreement on the job a chosen candidate is offered, so that each side knows what it promised about the job a chosen candidate is offered, and can hold the other to it. Who is bound is stated by the employment contract record. What each side must do is stated by the employment contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the employment contract record. Whether it is kept is seen from nothing, because an offer has nothing to keep to until both sides sign it. What follows when it is not kept is stated by nothing, because an offer that was not signed cannot be broken. It starts when a candidate is selected. It reads the relationship, job requisition, compensation plan, budget and obligation records. It is held to the decision rights record. The human capital agent performs it. It writes the employment contract record."
export const e7_2_4_1: Element = {
  id: "7.2.4.1", level: 4, parent: E7_2_4,
  pcf_id: 10463,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.69), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: EmploymentContract, words: "the job a chosen candidate is offered" }, {
    parties: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    promises: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    kept: proposed({ none: "an offer has nothing to keep to until both sides sign it" }, TEMPLATE_DRAFT),
    broken: proposed({ none: "an offer that was not signed cannot be broken" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EmploymentContract, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: JobRequisition, place: "inside" },
    { record: CompensationPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
