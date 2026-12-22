// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7, E7_5_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { CompensationTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PayDueComputation = owed("pay-due", "computation", "a computation with no module yet");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10412, name: "Reward and retain employees"
// APQC PCF 8.0, element 10412, definition: "Creating frameworks for rewarding and recognizing employees with the objective of retaining them. Create and manage programs for provision of rewards, recognition, and motivation. Manage and administer the benefits for employees. Help assist and retain employees. Administer payroll to employees. Suggested KPIs"
// Ours, printed from the slots below, name: "Set and give the compensation for the work people do for the business"
// Ours, printed from the slots below, definition: "Set and give the compensation for the work people do for the business, so that people are paid fairly and on time for the work people do for the business, in a way the business can afford. Who receives it is stated by the people record. What is given, and how much, is stated by the compensation plan record and pay due, which process 7.5.4 computes. What earns it is stated by the employment contract record. The rule that sets it is stated by the compensation plan record. When it is given is stated by the pay run record. It is approved only by the decision rights record. It starts when the decision on total compensation and rewards is taken, a review of pay and rewards falls due, a person joins, a person has a life event, the benefits enrollment window opens, the decision on total compensation and rewards names a program, retention indicators cross a line, a pay period ends, an employee suggestion arrives or an employee survey response arrives. It reads the ownership, policy, connection, money summary, budget, timesheet, people, pay run, obligation, employee suggestion and employee survey response records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the employment contract, benefit enrollment and compensation plan records. It raises a request to pay benefits and a request to pay run. It computes pay comparison, engagement and retention indicators, benefit reconciliation, pay due and suggestion themes."
export const e7_5: Element = {
  id: "7.5", level: 2, parent: E7,
  pcf_id: 10412,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("set and give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: CompensationPlan, words: "the work people do for the business" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    what: proposed([{ record: CompensationPlan }, { computed: PayDueComputation, from: E7_5_4 }], TEMPLATE_DRAFT),
    for: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
