// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_1_2_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { ContinuityTemplate, IssueTemplate, ObligationTemplate, RiskTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExpectedLossComputation = owed("expected-loss", "computation", "a computation with no module yet");
const RecoveryLimitsDecision = owed("recovery-limits", "decision", "a decision kind with no module yet", "recovery limits");
const RiskTreatmentDecision = owed("risk-treatment", "decision", "a decision kind with no module yet", "risk treatment");

// APQC PCF 8.0, element 16437, name: "Manage Enterprise Risk, Compliance, Remediation, and Resiliency"
// APQC PCF 8.0, element 16437, definition: "Ensuring that an organization effectively manages its risk. Process groups are aligned with traditional risk management activities."
// Ours, printed from the slots below, name: "Manage each risk to the business and everyone who relies on it"
// Ours, printed from the slots below, definition: "Manage each risk to the business and everyone who relies on it, so that what could harm the business and everyone who relies on it is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. Its other object is the obligations on how the business is run, so that the business does what it must about how the business is run, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record and the filing record. What follows when it is not kept is stated by the obligation record. Its other object is each issue with work that broke a rule or did harm, so that what has gone wrong with work that broke a rule or did harm is put right, and does not come back. What went wrong is stated by the audit finding record and the incident record. Whom it harms, and how badly, is stated by the audit finding record and the incident record. Why it happened is stated by the corrective action record. What puts it right is stated by the corrective action record. Who answers for it is stated by the corrective action record. That it is over is shown by the corrective action record. Its other object is the continuity of the business, so that the business keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by the continuity plan record and the risk record. How long it may stop is stated by the recovery limits decision and the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record says who may declare that a disruption has begun. That it works is shown by the exercise record."
export const e11: Element = {
  id: "11.0", level: 1, parent: BUSINESS,
  pcf_id: 16437,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the business and everyone who relies on it" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ObligationTemplate, { of: Obligation, words: "how the business is run" }, {
      says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      shown: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
      broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    }),
    objectOf(IssueTemplate, { of: CorrectiveAction, words: "work that broke a rule or did harm" }, {
      what: proposed([{ record: AuditFinding }, { record: Incident }], TEMPLATE_DRAFT),
      harmed: proposed([{ record: AuditFinding }, { record: Incident }], TEMPLATE_DRAFT),
      cause: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
      fix: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
      owner: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
      closed_when: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    }),
    objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the business" }, {
      vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
      threats: proposed([{ record: ContinuityPlan }, { record: Risk }], TEMPLATE_DRAFT),
      time: proposed([{ decision: RecoveryLimitsDecision }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
      way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
      declared_by: proposed({ none: "no record says who may declare that a disruption has begun" }, TEMPLATE_DRAFT),
      tested: proposed({ record: Exercise }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
