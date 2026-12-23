// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_2, E7_2_4, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, WorkerTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const JobRequisition = owed("job-requisition", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const EquityGrantRequest = owed("equity-grant", "request", "a request kind with no module yet", "equity grant");
const FounderAgreementRequest = owed("founder-agreement", "request", "a request kind with no module yet", "founder agreement");
const ProvisionAccessRequest = owed("provision-access", "request", "a request kind with no module yet", "provision access");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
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
  outputs: proposed([{ record: EmploymentContract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 10464, name: "Negotiate offer"
// APQC PCF 8.0, element 10464, definition: "Negotiating an offer with selected candidates. Discuss the job offer with the candidate to ensure a mutual understanding."
// Ours, printed from the slots below, name: "Negotiate the agreement on the final terms of a job offer"
// Ours, printed from the slots below, definition: "Negotiate the agreement on the final terms of a job offer, so that each side knows what it promised about the final terms of a job offer, and can hold the other to it. Who is bound is stated by the employment contract record. What each side must do is stated by the employment contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the employment contract record. Whether it is kept is seen from nothing, because the terms are not in force until both sides sign them. What follows when it is not kept is stated by the employment contract record. It starts when a candidate is selected. It reads the employment contract, compensation plan, budget and ownership records. It is held to the decision rights and delegation records. The founder performs it. It writes the employment contract record."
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
  outputs: proposed([{ record: EmploymentContract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 10465, name: "Hire candidate"
// APQC PCF 8.0, element 10465, definition: "Wrapping up the process for hiring candidates. Agree to all hiring terms and conditions. Have the candidate accept and sign the job offer."
// Ours, printed from the slots below, name: "Take on each worker in a role that was just filled"
// Ours, printed from the slots below, definition: "Take on each worker in a role that was just filled, so that the right person does the work of a role that was just filled, is treated fairly and knows where they stand. Who they are is stated by the people record. The stage they are at is stated by the people record and the relationship record. What work they do is stated by the role record and the employment contract record. What they can do is stated by the relationship record. What they are promised is stated by the employment contract record. What they want next is stated by the relationship record. It starts when the employment contract record is written. It reads the relationship, employment contract and job requisition records. It is held to the decision rights, founder agreement and delegation records. The founder performs it. It writes the people and relationship records. It raises a founder agreement request and a request to provision access."
export const e7_2_4_3: Element = {
  id: "7.2.4.3", level: 4, parent: E7_2_4,
  pcf_id: 10465,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("take on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(WorkerTemplate, { of: People, words: "a role that was just filled" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    stage: proposed([{ record: People }, { record: Relationship }], TEMPLATE_DRAFT),
    work: proposed([{ record: Role }, { record: EmploymentContract }], TEMPLATE_DRAFT),
    able: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    terms: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    wants: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: FounderAgreementRequest, type: "stored", place: "inside" },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: EmploymentContract, place: "inside" },
    { record: JobRequisition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_2_4 },
    { ref: FounderAgreement, source: E7_2_4 },
    { ref: Delegation, source: E7_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
