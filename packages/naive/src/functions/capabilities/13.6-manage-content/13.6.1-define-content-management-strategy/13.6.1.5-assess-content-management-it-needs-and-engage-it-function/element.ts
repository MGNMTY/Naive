import { E13_6_1, E13_6_1_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentStrategyDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21652, name: "Assess content management IT needs and engage IT function"
// APQC PCF 8.0, element 21652, definition: "Assessing technology requirements for content management and collaborating with the IT function to align systems, integration, security, and support with content management needs. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Work out each requirement of the systems that hold content"
// Ours, printed from the slots below, definition: "Work out each requirement of the systems that hold content, so that whoever makes the systems that hold content, and whoever checks it, mean the same thing by done. What must hold is stated by a request request that activity 13.6.1.5 raises. Where it comes from is stated by the content strategy decision. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because the request to IT carries no date. That it holds is shown by nothing, because nothing says how a new system is tested against what was asked for. It is changed or dropped only by the decision rights record. It starts when the content strategy decision is taken. It reads the content strategy record. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the decision record, project stakeholder register and request records."
export const e13_6_1_5: Element = {
  id: "13.6.1.5", level: 4, parent: E13_6_1,
  pcf_id: 21652,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "the systems that hold content" }, {
    must_hold: proposed({ request: Request, raised_by: E13_6_1_5 }, TEMPLATE_DRAFT),
    asked_by: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the request to IT carries no date" }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing says how a new system is tested against what was asked for" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: ContentStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
