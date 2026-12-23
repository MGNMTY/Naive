// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_9, E13_9_2, E13_9_2_1, E13_9_2_2, E13_9_3_3 } from "./handles.ts";
import { E10_1_4, E10_2_2, E10_2_4, E10_4_4, E10_4_7, E10_4_8, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { IdeaTemplate, IssueTemplate, ObligationTemplate, PolicyTemplate, ProgramTemplate, RiskTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EhsPolicyDecision = owed("ehs-policy", "decision", "a decision kind with no module yet", "EHS policy");
const EhsReportDocument = owed("ehs-report", "document-kind", "a document kind with no module yet", "EHS report");
const EhsEvent = owed("ehs-event", "record-type", "the function views name it; its schema is not built");
const EhsObligationsAndRisksRequest = owed("ehs-obligations-and-risks", "request", "a request kind with no module yet", "EHS obligations and risks");
const EhsProcessRequest = owed("ehs-process", "request", "a request kind with no module yet", "EHS process");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EhsEventHappened = owed("ehs-event-happened", "trigger", "an event with no module yet", "an EHS event happens");
const EhsImpactsDetermined = owed("ehs-impacts-determined", "trigger", "an event with no module yet", "the EHS impacts are known");

// APQC PCF 8.0, element 11181, name: "Develop EHS program"
// APQC PCF 8.0, element 11181, definition: "Identify the requirements for regulation and shareholders. Assess future risks and opportunities. Develop a policy for the EHS program. Record and manage EHS program events."
// Ours, printed from the slots below, name: "Develop the program for safe work and a clean environment"
// Ours, printed from the slots below, definition: "Develop the program for safe work and a clean environment, so that the separate work on safe work and a clean environment adds up to one lasting benefit. The benefit it serves is stated by the EHS policy decision. The work it holds together is stated by an EHS obligations and risks request that activity 13.9.2.1 raises and an EHS process request that activity 13.9.3.3 raises. Who takes part is stated by the people record. The rules it runs by are stated by the EHS policy decision. The money it may use is stated by nothing, because no money is set apart for this program. Whether the benefit comes is seen from the EHS report record. It is changed or ended only by the decision rights record. It starts when the EHS impacts are known or an EHS event happens. It reads the obligation, risk and ehs event records. It is held to the decision rights record. The capabilities agent performs it. It writes the ehs event record. It records the EHS policy decision. It raises an EHS obligations and risks request."
export const e13_9_2: Element = {
  id: "13.9.2", level: 3, parent: E13_9,
  pcf_id: 11181,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: EhsEvent, words: "safe work and a clean environment" }, {
    benefit: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    work: proposed([{ request: EhsObligationsAndRisksRequest, raised_by: E13_9_2_1 }, { request: EhsProcessRequest, raised_by: E13_9_3_3 }], TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no money is set apart for this program" }, TEMPLATE_DRAFT),
    progress: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EhsPolicyDecision, type: "stored", place: "inside" },
    { record: EhsEvent, type: "stored", place: "inside" },
    { record: EhsObligationsAndRisksRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: EhsEvent, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: EhsImpactsDetermined },
    { kind: "event", ref: EhsEventHappened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E10_2_2,"kind":"control"},{"to":E10_4_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11188, name: "Identify regulatory and stakeholder requirements"
// APQC PCF 8.0, element 11188, definition: "Determining any protocols or standards to comply with, set by regulatory agencies or the organization's stakeholders. Closely examine all standards and matters of compliance relating to the environment, health, and safety."
// Ours, printed from the slots below, name: "Find the obligations on health, safety and the environment"
// Ours, printed from the slots below, definition: "Find the obligations on health, safety and the environment, so that the business does what it must about health, safety and the environment, and can show that it did. What must or must not be done is stated by an EHS obligations and risks request that activity 13.9.2.1 raises and the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the EHS impacts are known or an EHS event happens. It reads the obligation record. It is held to the decision rights record. The capabilities agent performs it. It raises an EHS obligations and risks request."
export const e13_9_2_1: Element = {
  id: "13.9.2.1", level: 4, parent: E13_9_2,
  pcf_id: 11188,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "health, safety and the environment" }, {
    says: proposed([{ request: EhsObligationsAndRisksRequest, raised_by: E13_9_2_1 }, { record: Obligation }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsObligationsAndRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11189, name: "Assess future risks and opportunities"
// APQC PCF 8.0, element 11189, definition: "Evaluating any risks and opportunities that might affect the environmental, health, and safety of products/services. Leverage techniques such as cost-benefit analysis, trend extrapolation, systems analysis, social surveys, historical surveys, historical analogy, Delphi, conferences, workshops, briefings, hearings, advisory committees, moot courts, artistic judgment, on-site field investigation, scaling techniques, and scenario creation."
// Ours, printed from the slots below, name: "Assess each risk to safe and clean work in the years ahead"
// Ours, printed from the slots below, definition: "Assess each risk to safe and clean work in the years ahead, so that what could harm safe and clean work in the years ahead is answered before it happens. What could happen is stated by an EHS obligations and risks request that activity 13.9.2.2 raises. What would cause it is stated by the risk record and the ehs event record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. Its other object is each idea for safer and cleaner work, so that a good idea for safer and cleaner work is not lost, and a weak one is dropped early. The thing itself is stated by an EHS obligations and risks request that activity 13.9.2.2 raises. Who had it is stated by the request record. The need it would meet is stated by nothing, because the request names a chance to do better and not who it would help. What it could be worth is stated by nothing, because nobody has put a price on the chance. The cheapest way to find out is stated by nothing, because nothing written says how the chance would be tried out. Whether it is taken up, kept or dropped is stated by the request record. It starts when the EHS impacts are known or an EHS event happens. It reads the risk and ehs event records. It is held to the decision rights record. The capabilities agent performs it. It raises an EHS obligations and risks request."
export const e13_9_2_2: Element = {
  id: "13.9.2.2", level: 4, parent: E13_9_2,
  pcf_id: 11189,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "safe and clean work in the years ahead" }, {
    event: proposed({ request: EhsObligationsAndRisksRequest, raised_by: E13_9_2_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: EhsEvent }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IdeaTemplate, { of: Risk, words: "safer and cleaner work" }, {
      what: proposed({ request: EhsObligationsAndRisksRequest, raised_by: E13_9_2_2 }, TEMPLATE_DRAFT),
      from: proposed({ record: Request }, TEMPLATE_DRAFT),
      need: proposed({ none: "the request names a chance to do better and not who it would help" }, TEMPLATE_DRAFT),
      worth: proposed({ none: "nobody has put a price on the chance" }, TEMPLATE_DRAFT),
      test: proposed({ none: "nothing written says how the chance would be tried out" }, TEMPLATE_DRAFT),
      fate: proposed({ record: Request }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsObligationsAndRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: EhsEvent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11190, name: "Create EHS policy"
// APQC PCF 8.0, element 11190, definition: "Creating a plan for managing the environmental, health, and safety impact of products/services. Establish minimum requirements for the organization regarding the environment at large and the health and safety of employees. Develop policies, written procedures, and supporting tools to dictate how the organization will meet policy requirements."
// Ours, printed from the slots below, name: "Write the policy on safe work and care for the environment"
// Ours, printed from the slots below, definition: "Write the policy on safe work and care for the environment, so that every case of safe work and care for the environment is decided the same way, without asking each time. The rules are stated by the EHS policy decision. Whom and what they bind is stated by the EHS policy decision. The figures it fixes are stated by the EHS policy decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the ehs event record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when the EHS impacts are known or an EHS event happens. It reads the obligation and risk records. It is held to the decision rights record. The founder performs it. It records the EHS policy decision."
export const e13_9_2_3: Element = {
  id: "13.9.2.3", level: 4, parent: E13_9_2,
  pcf_id: 11190,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: EhsEvent, words: "safe work and care for the environment" }, {
    rules: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    binds: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    limits: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to dictate how the organization will meet policy requirements", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11191, name: "Record and manage EHS events"
// APQC PCF 8.0, element 11191, definition: "Recording and managing all events and activities associated with complying with environmental, health and safety standards. Create event calendars. Assign funds. Educate employees. Conduct events."
// Ours, printed from the slots below, name: "Record each issue with health, safety or the environment at work"
// Ours, printed from the slots below, definition: "Record each issue with health, safety or the environment at work, so that what has gone wrong with health, safety or the environment at work is put right, and does not come back. What went wrong is stated by the ehs event record. Whom it harms, and how badly, is stated by the ehs event record. Why it happened is stated by the postmortem record. What puts it right is stated by the postmortem record. Who answers for it is stated by the postmortem record. That it is over is shown by the postmortem record. It starts when the EHS impacts are known or an EHS event happens. It reads the ehs event record. It is held to the decision rights record. The capabilities agent performs it. It writes the ehs event record."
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
  outputs: proposed([{ record: EhsEvent, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: EhsEvent, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
