// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4 } from "./handles.ts";
import { TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { IssueTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const GrievanceOutcomeDecision = owed("grievance-outcome", "decision", "a decision kind with no module yet", "grievance outcome");
const EmployeeCase = owed("employee-case", "record-type", "the function views name it; its schema is not built");
const LegalMatterRequest = owed("legal-matter", "request", "a request kind with no module yet", "legal matter");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GrievanceRaised = owed("grievance-raised", "trigger", "an event with no module yet", "a person raises a grievance");

// APQC PCF 8.0, element 10531, name: "Manage employee grievances"
// APQC PCF 8.0, element 10531, definition: "Taking care or resolving any complaint raised by an employee by procedures provided for in a collective agreement, an employment contract, or by other mechanisms established by an employer."
// Ours, printed from the slots below, name: "Resolve each issue with how an employee is treated"
// Ours, printed from the slots below, definition: "Resolve each issue with how an employee is treated, so that what has gone wrong with how an employee is treated is put right, and does not come back. What went wrong is stated by the employee case record. Whom it harms, and how badly, is stated by the employee case record. Why it happened is stated by the employee case record. What puts it right is stated by the grievance outcome decision. Who answers for it is stated by the delegation record. That it is over is shown by the employee case record. It starts when a person raises a grievance. It reads the people, policy and obligation records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the employee case record. It records the grievance outcome decision. It raises a legal matter request."
export const e7_4_4: Element = {
  id: "7.4.4", level: 3, parent: E7_4,
  pcf_id: 10531,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("resolve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: EmployeeCase, words: "how an employee is treated" }, {
    what: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
    fix: proposed({ decision: GrievanceOutcomeDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: EmployeeCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EmployeeCase, type: "stored", place: "inside" },
    { record: GrievanceOutcomeDecision, type: "stored", place: "inside" },
    { record: LegalMatterRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: GrievanceRaised }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
