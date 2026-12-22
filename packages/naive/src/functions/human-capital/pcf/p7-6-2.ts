// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5_2, E7_6, E7_6_2, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { E8_3_8 } from "../../it/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SeparationDecision } from "../../metamodel/owed-decisions.ts";
import { EmploymentContract } from "../../metamodel/owed-records.ts";
import { EndSponsoredWorkersRequest, FinalPayRequest, RevokeAccessRequestRequest } from "../../metamodel/owed-requests.ts";
import { Founder, HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { LeaveStarted, PersonAskedToLeave, SeparationDecided } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10513, name: "Manage separation"
// APQC PCF 8.0, element 10513, definition: "Managing the process of employee separation, including leaves of absence, resignations, discharges, and layoffs. Inform the employee of the termination. Complete paperwork for continuation of benefits. Enter employment status change into system."
export const e7_6_2: Element = {
  id: "7.6.2", level: 3, parent: E7_6,
  pcf_id: 10513,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("separate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: SeparationDecision, type: "stored", place: "inside" },
    { record: RevokeAccessRequestRequest, type: "stored", place: "inside" },
    { record: EndSponsoredWorkersRequest, type: "stored", place: "inside" },
    { record: FinalPayRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: PersonAskedToLeave },
    { kind: "event", ref: LeaveStarted },
    { kind: "event", ref: SeparationDecided },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_7_3,"kind":"input"},{"to":E7_7_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E7_5_2,"kind":"input"},{"to":E8_3_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10514, name: "Manage retirement"
// APQC PCF 8.0, element 10514, definition: "Managing and administering instances where a person stops employment completely."
export const e7_6_2_1: Element = {
  id: "7.6.2.1", level: 4, parent: E7_6_2,
  pcf_id: 10514,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("retire", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: People, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10515, name: "Manage leave of absence"
// APQC PCF 8.0, element 10515, definition: "Managing the period of time that an employee must be away from their primary job, while maintaining the status of employee (i.e., paid and unpaid leave of absence but not vacations, holidays, hiatuses, sabbaticals, and work-from-home programs)."
export const e7_6_2_2: Element = {
  id: "7.6.2.2", level: 4, parent: E7_6_2,
  pcf_id: 10515,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: People, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_6_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21710, name: "Manage offboarding"
// APQC PCF 8.0, element 21710, definition: "Coordinating activities related to employee departures, including transitions, knowledge transfer, and administrative actions, to support orderly and compliant workforce exits."
export const e7_6_2_3: Element = {
  id: "7.6.2.3", level: 4, parent: E7_6_2,
  pcf_id: 21710,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: RevokeAccessRequestRequest, type: "stored", place: "inside" },
    { record: EndSponsoredWorkersRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SeparationDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_6_2 },
    { ref: Delegation, source: E7_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support orderly", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10516, name: "Develop and implement employee outplacement"
// APQC PCF 8.0, element 10516, definition: "Helping former employees transition to new jobs or to re-orient themselves in the job market. Deliver help through one-on-one sessions or in a group format. Provide guidance in career evaluation, resume writing, interview preparation, developing networks, and job searching."
export const e7_6_2_4: Element = {
  id: "7.6.2.4", level: 4, parent: E7_6_2,
  pcf_id: 10516,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("outplacement help is said by a person and keeps no record"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
