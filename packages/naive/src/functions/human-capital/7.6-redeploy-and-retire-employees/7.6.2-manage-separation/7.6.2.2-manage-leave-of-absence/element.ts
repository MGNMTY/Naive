import { E7_6_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";
import { LeaveOfAbsence } from "../../../../../records/types/leave-of-absence.record.ts";

// APQC PCF 8.0, element 10515, name: "Manage leave of absence"
// APQC PCF 8.0, element 10515, definition: "Managing the period of time that an employee must be away from their primary job, while maintaining the status of employee (i.e., paid and unpaid leave of absence but not vacations, holidays, hiatuses, sabbaticals, and work-from-home programs)."
// Ours, printed from the slots below, name: "Handle each request for a long leave from work"
// Ours, printed from the slots below, definition: "Handle each request for a long leave from work, so that whoever asks for a long leave from work gets a fair answer in time. Who asks is stated by the people record. What is asked is stated by the people record. What entitles them to it is stated by the obligation record and the compensation plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because no record says by when a request for leave is answered. The answer, and why, is stated by the people record. It starts when the people record is written. It reads the people and obligation records. It is held to the decision rights record. The human capital agent performs it. It writes the leave of absence record."
export const e7_6_2_2: Element = {
  id: "7.6.2.2", level: 4, parent: E7_6_2,
  pcf_id: 10515,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: People, words: "a long leave from work" }, {
    asker: proposed({ record: People }, TEMPLATE_DRAFT),
    asked: proposed({ record: People }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Obligation }, { record: CompensationPlan }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when a request for leave is answered" }, TEMPLATE_DRAFT),
    answer: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: LeaveOfAbsence, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_6_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
