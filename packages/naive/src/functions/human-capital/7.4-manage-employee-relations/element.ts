import { E7, E7_5_1_7 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { EmployeeCase, EngagementAndRetentionIndicatorsComputation, MeetingObligation } from "../../shared/owed.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { EmploymentContract } from "../../../records/types/employment-contract.record.ts";

// APQC PCF 8.0, element 17052, name: "Manage employee relations"
// APQC PCF 8.0, element 17052, definition: "Assisting general management in developing, maintaining, and improving employee relationships. This is accomplished through communication, performance management, processing grievances, and/or dispute. Interpret and convey organizational policies."
// Ours, printed from the slots below, name: "Look after the relationship with the people who work for the business"
// Ours, printed from the slots below, definition: "Look after the relationship with the people who work for the business, so that the people who work for the business and the business both keep getting what they stay for. The other side is stated by the people record. What the business gets from it is stated by the role record. What the business owes them is stated by the employment contract record and the obligation record. Who speaks to them, and how often, is stated by the meeting obligation record. What has passed between them is stated by the employee case record and the meeting record. How it stands now is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It starts when employees name a representative, the law requires an employee representative, an employee representative asks to bargain, a labor agreement nears its end, a labor agreement is signed, the relationship with an employee representative is quiet past its timer, a person raises a grievance, a person is hired in a new place or a source the obligations cite changes. It reads the compensation plan, budget, money summary, meeting, policy, obligation and people records. It is held to the founder agreement, delegation, decision rights and publication policy records. The human capital agent performs it. It writes the employment contract, bargaining round, relationship and employee case records. It records the labor agreement and grievance outcome decisions. It raises a legal matter request and an employment obligation request. It computes employment obligations."
export const e7_4: Element = {
  id: "7.4", level: 2, parent: E7,
  pcf_id: 17052,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("look after", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: People, words: "the people who work for the business" }, {
    party: proposed({ record: People }, TEMPLATE_DRAFT),
    gives: proposed({ record: Role }, TEMPLATE_DRAFT),
    owed: proposed([{ record: EmploymentContract }, { record: Obligation }], TEMPLATE_DRAFT),
    contact: proposed({ record: MeetingObligation }, TEMPLATE_DRAFT),
    history: proposed([{ record: EmployeeCase }, { record: Meeting }], TEMPLATE_DRAFT),
    health: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
