import { E13_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20145, name: "Assign change champion(s)"
// APQC PCF 8.0, element 20145, definition: "Utilizing champions that have been trained to carry out needed changes. Engage champions to communicate roles and responsibilities for the change."
// Ours, printed from the slots below, name: "Assign each role in speaking for a change in each team"
// Ours, printed from the slots below, definition: "Assign each role in speaking for a change in each team, so that every part of speaking for a change in each team has one holder who knows it is theirs. What its holder answers for is stated by the change plan record. What its holder may decide is stated by nothing, because no record says what a champion of a change may decide. What its holder must be able to do is stated by the change plan record. Who holds it is stated by the change plan record. Who oversees it is stated by the change plan record. Who stands in is stated by nothing, because no record names who stands in for a champion of a change. It starts when the change plan is accepted. It reads the organizational change and change plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the decision record, organizational change, process and request records."
export const e13_4_2_5: Element = {
  id: "13.4.2.5", level: 4, parent: E13_4_2,
  pcf_id: 20145,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: ChangePlan, words: "speaking for a change in each team" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    may: proposed({ none: "no record says what a champion of a change may decide" }, TEMPLATE_DRAFT),
    needs: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    holder: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a champion of a change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: OrganizationalChange, place: "inside" }, { record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
