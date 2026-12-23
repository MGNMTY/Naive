import { E13_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 17494, name: "Determine immediate action(s)"
// APQC PCF 8.0, element 17494, definition: "Initiating immediate corrective, preventative, or no action based upon the impact and likelihood of reoccurrence. Consider cost/benefit, risk exposure, timing, the assignment of responsibility, and other pertinent factors ."
// Ours, printed from the slots below, name: "Make the decision about what to do at once when quality fails"
// Ours, printed from the slots below, definition: "Make the decision about what to do at once when quality fails, so that the choice about what to do at once when quality fails is made once, by the one who may make it, for reasons that can be read later. The question is stated by the postmortem record. What could be chosen is stated by nothing, because no record holds the other steps that were weighed at the time. The options are judged by the postmortem record. What is known about each option is stated by the postmortem record and the process record. Who may decide is stated by the decision rights record. What follows from it is stated by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem and process records. It is held to the rule that a cause is a condition and never a person. The capabilities agent performs it. It writes the postmortem record."
export const e13_3_3_2: Element = {
  id: "13.3.3.2", level: 4, parent: E13_3_3,
  pcf_id: 17494,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Postmortem, words: "what to do at once when quality fails" }, {
    question: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record holds the other steps that were weighed at the time" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Postmortem }, { record: Process }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Postmortem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
