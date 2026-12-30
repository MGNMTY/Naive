import { E13_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 17493, name: "Assess potential impact"
// APQC PCF 8.0, element 17493, definition: "Analyzing any nonconformance events. Determine the need for corrective and/or preventative action(s). Leverage root-cause analysis, risk exposure, and other evaluations to properly review and approve/reject subsequent actions."
// Ours, printed from the slots below, name: "Assess each risk to whatever a quality failure touches"
// Ours, printed from the slots below, definition: "Assess each risk to whatever a quality failure touches, so that what could harm whatever a quality failure touches is answered before it happens. What could happen is stated by the postmortem record. What would cause it is stated by the process record, the ehs event record, the support case record and the bug record. Its likelihood is stated by nothing, because no record says how likely it is that a quality failure spreads. What it would do is stated by the postmortem record. What is done about it is stated by the postmortem record. Who answers for it is stated by the postmortem record. When it is looked at again is stated by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the quality characteristic, quality plan, process, ehs event, support case, bug and obligation records. It is held to the rule that a cause is a condition and never a person. The capabilities agent performs it. It writes the postmortem record."
export const e13_3_3_1: Element = {
  id: "13.3.3.1", level: 4, parent: E13_3_3,
  pcf_id: 17493,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Postmortem, words: "whatever a quality failure touches" }, {
    event: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    source: proposed([{ record: Process }, { record: EhsEvent }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    likelihood: proposed({ none: "no record says how likely it is that a quality failure spreads" }, TEMPLATE_DRAFT),
    effect: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    answer: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    review: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Postmortem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: EhsEvent, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
