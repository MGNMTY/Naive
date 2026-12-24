import { E13_3_3, E13_3_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, CorrectiveActionRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 17496, name: "Take corrective or preventative action"
// APQC PCF 8.0, element 17496, definition: "Pursuing corrective and preventative activities to eliminate the cause of a detected nonconformity. Define the nonconformity. Communicate and assign responsibility. Identify the appropriate corrective and preventive action. Implement and monitor for reoccurrence."
// Ours, printed from the slots below, name: "Make each change to whatever let a quality failure happen"
// Ours, printed from the slots below, definition: "Make each change to whatever let a quality failure happen, so that whatever let a quality failure happen is altered on purpose, and what depended on the old way still works. What is altered is stated by the postmortem record and a corrective action request that activity 13.3.3.4 raises. Why it is made is stated by the postmortem record. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when such a condition is altered. How it is undone is stated by nothing, because no record keeps how a corrective action is undone. It is approved only by the decision rights record. That it took hold is shown by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem, process and obligation records. It is held to the rule that a cause is a condition and never a person. The capabilities agent performs it. It writes the postmortem record. It raises a corrective action request."
export const e13_3_3_4: Element = {
  id: "13.3.3.4", level: 4, parent: E13_3_3,
  pcf_id: 17496,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Postmortem, words: "whatever let a quality failure happen" }, {
    from_to: proposed([{ record: Postmortem }, { request: CorrectiveActionRequest, raised_by: E13_3_3_4 }], TEMPLATE_DRAFT),
    reason: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    touches: proposed({ record: Process }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when such a condition is altered" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how a corrective action is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Postmortem, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: Process, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to eliminate the cause of a detected nonconformity", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
