// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_5, E13_3, E13_3_3, E13_3_3_4, E13_8_11 } from "./handles.ts";
import { E11_3_1, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, DecisionTemplate, IssueTemplate, KnowledgeTemplate, RiskTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BlamelessCausesControl = owed("blameless-causes", "control", "a rule the function views name, with no module yet", "blameless: causes are conditions, never people");
const EhsEvent = owed("ehs-event", "record-type", "the function views name it; its schema is not built");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");
const CorrectiveActionRequest = owed("corrective-action", "request", "a request kind with no module yet", "corrective action");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerEscalationRaised = owed("customer-escalation-raised", "trigger", "an event with no module yet", "a customer escalation is raised");
const EhsEventHappened = owed("ehs-event-happened", "trigger", "an event with no module yet", "an EHS event happens");
const IncidentClosed = owed("incident-closed", "trigger", "an event with no module yet", "an incident is closed");
const ResultFoundNonConforming = owed("result-found-non-conforming", "trigger", "an event with no module yet", "a test result is found non-conforming");

// APQC PCF 8.0, element 17492, name: "Manage non-conformance"
// APQC PCF 8.0, element 17492, definition: "Handling any nonconformance activities or events. Assess the potential impact of nonconformity. Decide the immediate actions to take. Identify the root causes. Take corrective or preventive action. Ensure future conformance."
// Ours, printed from the slots below, name: "Handle each issue with work that fell short of the quality plan"
// Ours, printed from the slots below, definition: "Handle each issue with work that fell short of the quality plan, so that what has gone wrong with work that fell short of the quality plan is put right, and does not come back. What went wrong is stated by the postmortem record. Whom it harms, and how badly, is stated by the postmortem record. Why it happened is stated by the postmortem record. What puts it right is stated by the postmortem record. Who answers for it is stated by the postmortem record. That it is over is shown by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the quality plan, process, ehs event, support case, bug and obligation records. It is held to the blameless: causes are conditions, never people record. The capabilities agent performs it. It writes the postmortem record. It raises a corrective action request."
export const e13_3_3: Element = {
  id: "13.3.3", level: 3, parent: E13_3,
  pcf_id: 17492,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Postmortem, words: "work that fell short of the quality plan" }, {
    what: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    cause: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    fix: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Postmortem, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: EhsEvent, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: BlamelessCausesControl, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ResultFoundNonConforming },
    { kind: "event", ref: IncidentClosed },
    { kind: "event", ref: EhsEventHappened },
    { kind: "event", ref: CustomerEscalationRaised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 17493, name: "Assess potential impact"
// APQC PCF 8.0, element 17493, definition: "Analyzing any nonconformance events. Determine the need for corrective and/or preventative action(s). Leverage root-cause analysis, risk exposure, and other evaluations to properly review and approve/reject subsequent actions."
// Ours, printed from the slots below, name: "Assess each risk to whatever a quality failure touches"
// Ours, printed from the slots below, definition: "Assess each risk to whatever a quality failure touches, so that what could harm whatever a quality failure touches is answered before it happens. What could happen is stated by the postmortem record. What would cause it is stated by the process record, the ehs event record, the support case record and the bug record. Its likelihood is stated by nothing, because no record says how likely it is that a quality failure spreads. What it would do is stated by the postmortem record. What is done about it is stated by the postmortem record. Who answers for it is stated by the postmortem record. When it is looked at again is stated by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the quality plan, process, ehs event, support case, bug and obligation records. It is held to the blameless: causes are conditions, never people record. The capabilities agent performs it. It writes the postmortem record."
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

// APQC PCF 8.0, element 17494, name: "Determine immediate action(s)"
// APQC PCF 8.0, element 17494, definition: "Initiating immediate corrective, preventative, or no action based upon the impact and likelihood of reoccurrence. Consider cost/benefit, risk exposure, timing, the assignment of responsibility, and other pertinent factors ."
// Ours, printed from the slots below, name: "Make the decision about what to do at once when quality fails"
// Ours, printed from the slots below, definition: "Make the decision about what to do at once when quality fails, so that the choice about what to do at once when quality fails is made once, by the one who may make it, for reasons that can be read later. The question is stated by the postmortem record. What could be chosen is stated by nothing, because no record holds the other steps that were weighed at the time. The options are judged by the postmortem record. What is known about each option is stated by the postmortem record and the process record. Who may decide is stated by the decision rights record. What follows from it is stated by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem and process records. It is held to the blameless: causes are conditions, never people record. The capabilities agent performs it. It writes the postmortem record."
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

// APQC PCF 8.0, element 17495, name: "Identify root cause(s)"
// APQC PCF 8.0, element 17495, definition: "Recognizing the reasons that have triggered the nonconformance events or activities. Perform a root-cause analysis through documentary evidence and interviews. Involve the appropriate individuals. Leverage cause analysis and risk assessment."
// Ours, printed from the slots below, name: "Find the knowledge about why a quality failure happened"
// Ours, printed from the slots below, definition: "Find the knowledge about why a quality failure happened, so that what was learned about why a quality failure happened is used by those who were not there. What was learned is stated by the postmortem record. That it is so is shown by the postmortem record, the ehs event record, the support case record and the bug record. When it applies is stated by the postmortem record. Who knows it is stated by the postmortem record. Others find it through the postmortem record. When it stops being true is stated by nothing, because no record says when a cause that was found stops being true. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem, process, ehs event, support case and bug records. It is held to the blameless: causes are conditions, never people record. The capabilities agent performs it. It writes the postmortem record."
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

// APQC PCF 8.0, element 17496, name: "Take corrective or preventative action"
// APQC PCF 8.0, element 17496, definition: "Pursuing corrective and preventative activities to eliminate the cause of a detected nonconformity. Define the nonconformity. Communicate and assign responsibility. Identify the appropriate corrective and preventive action. Implement and monitor for reoccurrence."
// Ours, printed from the slots below, name: "Make each change to whatever let a quality failure happen"
// Ours, printed from the slots below, definition: "Make each change to whatever let a quality failure happen, so that whatever let a quality failure happen is altered on purpose, and what depended on the old way still works. What is altered is stated by the postmortem record and a corrective action request that activity 13.3.3.4 raises. Why it is made is stated by the postmortem record. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when such a condition is altered. How it is undone is stated by nothing, because no record keeps how a corrective action is undone. It is approved only by the decision rights record. That it took hold is shown by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem, process and obligation records. It is held to the blameless: causes are conditions, never people record. The capabilities agent performs it. It writes the postmortem record. It raises a corrective action request."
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

// APQC PCF 8.0, element 17497, name: "Close non-conformance"
// APQC PCF 8.0, element 17497, definition: "Closing nonconformance. Perform all the final processes related to the nonconformance, including documenting root causes. Document corrective and preventive actions."
// Ours, printed from the slots below, name: "Close each issue with work whose repair a person has reviewed"
// Ours, printed from the slots below, definition: "Close each issue with work whose repair a person has reviewed, so that what has gone wrong with work whose repair a person has reviewed is put right, and does not come back. What went wrong is stated by the postmortem record. Whom it harms, and how badly, is stated by the postmortem record. Why it happened is stated by the postmortem record. What puts it right is stated by the postmortem record. Who answers for it is stated by the postmortem record. That it is over is shown by the postmortem record. It starts when a test result is found non-conforming, an incident is closed, an EHS event happens or a customer escalation is raised. It reads the postmortem record. It is held to the blameless: causes are conditions, never people record. The founder performs it. It writes the postmortem record."
export const e13_3_3_5: Element = {
  id: "13.3.3.5", level: 4, parent: E13_3_3,
  pcf_id: 17497,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.5), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Postmortem, words: "work whose repair a person has reviewed" }, {
    what: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    cause: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    fix: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Postmortem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Postmortem, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BlamelessCausesControl, source: E13_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
