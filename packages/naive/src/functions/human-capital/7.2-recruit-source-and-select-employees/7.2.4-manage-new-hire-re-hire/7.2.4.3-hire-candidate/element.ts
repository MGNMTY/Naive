import { E7_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { WorkerTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, FounderAgreementRequest, ProvisionAccessRequest } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { FounderAgreement } from "../../../../../records/types/founder-agreement.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { EmploymentContract } from "../../../../../records/types/employment-contract.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10465, name: "Hire candidate"
// APQC PCF 8.0, element 10465, definition: "Wrapping up the process for hiring candidates. Agree to all hiring terms and conditions. Have the candidate accept and sign the job offer."
// Ours, printed from the slots below, name: "Take on each worker in a role that was just filled"
// Ours, printed from the slots below, definition: "Take on each worker in a role that was just filled, so that the right person does the work of a role that was just filled, is treated fairly and knows where they stand. Who they are is stated by the people record. The stage they are at is stated by the people record and the relationship record. What work they do is stated by the role record and the employment contract record. What they can do is stated by the relationship record. What they are promised is stated by the employment contract record. What they want next is stated by the relationship record. It starts when a candidate is selected. It reads the relationship, employment contract and job requisition records. It is held to the decision rights, founder agreement and delegation records. The founder performs it. It writes the people, relationship and employment contract records. It raises a founder agreement request and a request to provision access."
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
    { record: EmploymentContract, type: "stored", place: "inside" },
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
