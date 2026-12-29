import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_6, E7_7_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { EmploymentObligationRequest, HumanCapitalAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { WorkAssignment } from "../../../../records/types/work-assignment.record.ts";

const RelocationDecided = owed("relocation-decided", "trigger", "an event with no module yet", "a person decides a relocation");
const AssignmentDecided = owed("assignment-decided", "trigger", "an event with no module yet", "a person decides an assignment");

// APQC PCF 8.0, element 17055, name: "Relocate employees and manage assignments"
// APQC PCF 8.0, element 17055, definition: "Managing the relocation of employees in order to carry out assignments. Manage internal business processes to transfer employees, their families, and/or entire departments of a business to a new location."
// Ours, printed from the slots below, name: "Make each change to where a person works"
// Ours, printed from the slots below, definition: "Make each change to where a person works, so that where a person works is altered on purpose, and what depended on the old way still works. What is altered is stated by the people record. Why it is made is stated by nothing, because no record says why a person is moved to another place. Whom and what it touches is stated by the people record and the obligation record. What could go wrong is stated by nothing, because no record says what could go wrong when a person moves to another place. How it is undone is stated by nothing, because no record says how a move to another place is undone. It is approved only by the decision rights record. That it took hold is shown by the people record. It starts when a person decides a relocation or a person decides an assignment. It reads the people, obligation and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the people and work assignment records. It raises an employment obligation request."
export const e7_6_3: Element = {
  id: "7.6.3", level: 3, parent: E7_6,
  pcf_id: 17055,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: People, words: "where a person works" }, {
    from_to: proposed({ record: People }, TEMPLATE_DRAFT),
    reason: proposed({ none: "no record says why a person is moved to another place" }, TEMPLATE_DRAFT),
    touches: proposed([{ record: People }, { record: Obligation }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a person moves to another place" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a move to another place is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: EmploymentObligationRequest, type: "stored", place: "inside" },
    { record: WorkAssignment, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RelocationDecided },
    { kind: "event", ref: AssignmentDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_7_3,"kind":"input"},{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
