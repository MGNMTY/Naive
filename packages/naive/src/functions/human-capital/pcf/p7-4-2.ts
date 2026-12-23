// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LaborAgreementDecision = owed("labor-agreement", "decision", "a decision kind with no module yet", "labor agreement");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BargainingRequested = owed("bargaining-requested", "trigger", "a request with no module yet", "an employee representative asks to bargain");
const LaborAgreementNearEnd = owed("labor-agreement-near-end", "trigger", "a schedule with no module yet", "a labor agreement nears its end");

// APQC PCF 8.0, element 10484, name: "Manage collective bargaining process"
// APQC PCF 8.0, element 10484, definition: "Managing any negotiations between an employer and a group of employees that determine the conditions of employment. Engage employees to reach agreements in regulating working conditions."
// Ours, printed from the slots below, name: "Negotiate the agreement on pay and working conditions for a group of employees"
// Ours, printed from the slots below, definition: "Negotiate the agreement on pay and working conditions for a group of employees, so that each side knows what it promised about pay and working conditions for a group of employees, and can hold the other to it. Who is bound is stated by the employment contract record and the relationship record. What each side must do is stated by the employment contract record and the labor agreement decision. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the employment contract record. Whether it is kept is seen from nothing, because no record says whether both sides keep to the agreement for the group. What follows when it is not kept is stated by the employment contract record and the obligation record. It starts when an employee representative asks to bargain or a labor agreement nears its end. It reads the relationship, compensation plan, budget, money summary and obligation records. It is held to the decision rights and founder agreement records. The human capital agent performs it. It writes the employment contract record. It records the labor agreement decision."
export const e7_4_2: Element = {
  id: "7.4.2", level: 3, parent: E7_4,
  pcf_id: 10484,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("negotiate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: EmploymentContract, words: "pay and working conditions for a group of employees" }, {
    parties: proposed([{ record: EmploymentContract }, { record: Relationship }], TEMPLATE_DRAFT),
    promises: proposed([{ record: EmploymentContract }, { decision: LaborAgreementDecision }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    kept: proposed({ none: "no record says whether both sides keep to the agreement for the group" }, TEMPLATE_DRAFT),
    broken: proposed([{ record: EmploymentContract }, { record: Obligation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EmploymentContract, type: "stored", place: "inside" },
    { record: LaborAgreementDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: CompensationPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: FounderAgreement, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: BargainingRequested },
    { kind: "schedule", ref: LaborAgreementNearEnd },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
