import { E13_4_1, E13_4_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20144, name: "Determine degree/extent of impact"
// APQC PCF 8.0, element 20144, definition: "Evaluating the impact of threats to critical assets. Determine what assets will be impacted by the change."
// Ours, printed from the slots below, name: "Size up each change to each group's daily work"
// Ours, printed from the slots below, definition: "Size up each change to each group's daily work, so that each group's daily work is altered on purpose, and what depended on the old way still works. What is altered is stated by the change plan record. Why it is made is stated by the change plan record. Whom and what it touches is stated by the change plan record and the project stakeholder register record. What could go wrong is stated by the risk record. How it is undone is stated by nothing, because the change plan holds no way back to the old way of working. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when the process record is written. It reads the organizational change, change plan, project stakeholder register and process records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, project stakeholder register and request records."
export const e13_4_1_11: Element = {
  id: "13.4.1.11", level: 4, parent: E13_4_1,
  pcf_id: 20144,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("size up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangePlan, words: "each group's daily work" }, {
    from_to: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    back: proposed({ none: "the change plan holds no way back to the old way of working" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
