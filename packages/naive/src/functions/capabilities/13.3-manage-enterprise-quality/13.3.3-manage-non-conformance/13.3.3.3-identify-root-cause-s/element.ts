import { E13_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BlamelessCausesControl, CapabilitiesAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 17495, name: "Identify root cause(s)"
// APQC PCF 8.0, element 17495, definition: "Recognizing the reasons that have triggered the nonconformance events or activities. Perform a root-cause analysis through documentary evidence and interviews. Involve the appropriate individuals. Leverage cause analysis and risk assessment."
// Ours, printed from the slots below, name: "Find the knowledge about why a quality failure happened"
// Ours, printed from the slots below, definition: "Find the knowledge about why a quality failure happened, so that what was learned about why a quality failure happened is used by those who were not there. What was learned is stated by the postmortem record. That it is so is shown by the postmortem record, the ehs event record, the support case record and the bug record. When it applies is stated by the postmortem record. Who knows it is stated by the postmortem record. Others find it through the postmortem record. When it stops being true is stated by nothing, because no record says when a cause that was found stops being true. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem, process, ehs event, support case and bug records. It is held to the rule that a cause is a condition and never a person. The capabilities agent performs it. It writes the postmortem record."
export const e13_3_3_3: Element = {
  id: "13.3.3.3", level: 4, parent: E13_3_3,
  pcf_id: 17495,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: Postmortem, words: "why a quality failure happened" }, {
    learned: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: Postmortem }, { record: EhsEvent }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    applies: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    holder: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    reached: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a cause that was found stops being true" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Postmortem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: Process, place: "inside" },
    { record: EhsEvent, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BlamelessCausesControl, source: E13_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
