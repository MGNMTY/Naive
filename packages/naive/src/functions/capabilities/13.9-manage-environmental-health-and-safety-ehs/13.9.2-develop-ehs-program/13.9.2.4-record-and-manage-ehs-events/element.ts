import { E13_9_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11191, name: "Record and manage EHS events"
// APQC PCF 8.0, element 11191, definition: "Recording and managing all events and activities associated with complying with environmental, health and safety standards. Create event calendars. Assign funds. Educate employees. Conduct events."
// Ours, printed from the slots below, name: "Record each issue with health, safety or the environment at work"
// Ours, printed from the slots below, definition: "Record each issue with health, safety or the environment at work, so that what has gone wrong with health, safety or the environment at work is put right, and does not come back. What went wrong is stated by the ehs event record. Whom it harms, and how badly, is stated by the ehs event record. Why it happened is stated by the postmortem record. What puts it right is stated by the postmortem record. Who answers for it is stated by the postmortem record. That it is over is shown by the postmortem record. It starts when the EHS impacts are known or an EHS event happens. It reads the ehs event record. It is held to the decision rights record. The capabilities agent performs it. It writes the ehs event, postmortem and request records."
export const e13_9_2_4: Element = {
  id: "13.9.2.4", level: 4, parent: E13_9_2,
  pcf_id: 11191,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: EhsEvent, words: "health, safety or the environment at work" }, {
    what: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    harmed: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    cause: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    fix: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: EhsEvent, type: "stored", place: "inside" },
    { record: Postmortem, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: EhsEvent, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
