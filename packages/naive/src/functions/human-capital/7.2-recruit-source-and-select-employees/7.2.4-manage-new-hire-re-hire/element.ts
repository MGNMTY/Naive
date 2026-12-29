import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_2, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FounderAgreementRequest, HumanCapitalAgent, ProvisionAccessRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { FounderAgreement } from "../../../../records/types/founder-agreement.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { CompensationPlan } from "../../../../records/types/compensation-plan.record.ts";
import { EmploymentContract } from "../../../../records/types/employment-contract.record.ts";
import { JobRequisition } from "../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const EquityGrantRequest = owed("equity-grant", "request", "a request kind with no module yet", "equity grant");
const CandidateSelected = owed("candidate-selected", "trigger", "an event with no module yet", "a candidate is selected");

// APQC PCF 8.0, element 10443, name: "Manage new hire/re-hire"
// APQC PCF 8.0, element 10443, definition: "Creating and making job offers to the selected candidates. Fairly negotiate the job offers. Agree on terms with the candidate to complete the hiring process."
// Ours, printed from the slots below, name: "Reach the agreement on a new person joining the business"
// Ours, printed from the slots below, definition: "Reach the agreement on a new person joining the business, so that each side knows what it promised about a new person joining the business, and can hold the other to it. Who is bound is stated by the employment contract record. What each side must do is stated by the employment contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the employment contract record. Whether it is kept is seen from nothing, because no record says whether both sides keep to a new contract. What follows when it is not kept is stated by the employment contract record and the obligation record. It starts when a candidate is selected. It reads the relationship, job requisition, compensation plan, ownership, budget and obligation records. It is held to the decision rights, founder agreement and delegation records. The human capital agent performs it. It writes the people, employment contract and relationship records. It raises an equity grant request, a founder agreement request and a request to provision access."
export const e7_2_4: Element = {
  id: "7.2.4", level: 3, parent: E7_2,
  pcf_id: 10443,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("reach", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: EmploymentContract, words: "a new person joining the business" }, {
    parties: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    promises: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    kept: proposed({ none: "no record says whether both sides keep to a new contract" }, TEMPLATE_DRAFT),
    broken: proposed([{ record: EmploymentContract }, { record: Obligation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: EmploymentContract, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: EquityGrantRequest, type: "stored", place: "inside" },
    { record: FounderAgreementRequest, type: "stored", place: "inside" },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: JobRequisition, place: "inside" },
    { record: CompensationPlan, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: FounderAgreement, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CandidateSelected }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to complete the hiring process", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: proposed([{"to":E7_7_3,"kind":"input"},{"to":E7_7_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
