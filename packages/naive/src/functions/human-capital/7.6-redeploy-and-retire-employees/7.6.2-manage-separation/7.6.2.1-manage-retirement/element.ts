import { E7_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Departure } from "../../../../../records/types/departure.record.ts";
import { EmploymentContract } from "../../../../../records/types/employment-contract.record.ts";

// APQC PCF 8.0, element 10514, name: "Manage retirement"
// APQC PCF 8.0, element 10514, definition: "Managing and administering instances where a person stops employment completely."
// Ours, printed from the slots below, name: "Manage the plan for an employee's retirement"
// Ours, printed from the slots below, definition: "Manage the plan for an employee's retirement, so that those who work on an employee's retirement reach one result by a date, and each knows their part. The result it is meant to reach is stated by the people record. The work that gets there is stated by nothing, because no record says what work a retirement takes. Who does each part is stated by nothing, because no record says who does each part of a retirement. By when each part is done is stated by the people record. The money and hours it may use are stated by the employment contract record. What it takes for granted is stated by nothing, because no record says what the plan for a retirement takes for granted. Whether it is on course is seen from the people record. It is approved only by the decision rights record. It starts when a person asks to leave, a leave starts or a separation is decided. It reads the people, employment contract and obligation records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the people and departure records."
export const e7_6_2_1: Element = {
  id: "7.6.2.1", level: 4, parent: E7_6_2,
  pcf_id: 10514,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: People, words: "an employee's retirement" }, {
    result: proposed({ record: People }, TEMPLATE_DRAFT),
    work: proposed({ none: "no record says what work a retirement takes" }, TEMPLATE_DRAFT),
    who: proposed({ none: "no record says who does each part of a retirement" }, TEMPLATE_DRAFT),
    dates: proposed({ record: People }, TEMPLATE_DRAFT),
    cost: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for a retirement takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: People }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: Departure, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
