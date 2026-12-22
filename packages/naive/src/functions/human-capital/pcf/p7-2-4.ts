// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_2, E7_2_4, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CompensationPlan, EmploymentContract, JobRequisition, Relationship } from "../../metamodel/owed-records.ts";
import { EquityGrantRequest, FounderAgreementRequest, ProvisionAccessRequest } from "../../metamodel/owed-requests.ts";
import { Founder, HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { CandidateSelected } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10443, name: "Manage new hire/re-hire"
// APQC PCF 8.0, element 10443, definition: "Creating and making job offers to the selected candidates. Fairly negotiate the job offers. Agree on terms with the candidate to complete the hiring process."
export const e7_2_4: Element = {
  id: "7.2.4", level: 3, parent: E7_2,
  pcf_id: 10443,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("to complete the hiring process", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: proposed([{"to":E7_7_3,"kind":"input"},{"to":E7_7_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10463, name: "Draw up and make offer"
// APQC PCF 8.0, element 10463, definition: "Compiling job-related information for the selected candidates in order to make up a job. Include information about the job description, reporting relationship, salary, bonus potential, benefits, and vacation allotment."
export const e7_2_4_1: Element = {
  id: "7.2.4.1", level: 4, parent: E7_2_4,
  pcf_id: 10463,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.69), content: proposed("draw", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10464, name: "Negotiate offer"
// APQC PCF 8.0, element 10464, definition: "Negotiating an offer with selected candidates. Discuss the job offer with the candidate to ensure a mutual understanding."
export const e7_2_4_2: Element = {
  id: "7.2.4.2", level: 4, parent: E7_2_4,
  pcf_id: 10464,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure a mutual understanding", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10465, name: "Hire candidate"
// APQC PCF 8.0, element 10465, definition: "Wrapping up the process for hiring candidates. Agree to all hiring terms and conditions. Have the candidate accept and sign the job offer."
export const e7_2_4_3: Element = {
  id: "7.2.4.3", level: 4, parent: E7_2_4,
  pcf_id: 10465,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("hire", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
