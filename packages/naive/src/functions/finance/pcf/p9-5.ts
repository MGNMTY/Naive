// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PayrollTaxFormsDocument = owed("payroll-tax-forms", "document-kind", "a document kind with no module yet", "payroll tax forms");
const TimeEntry = owed("time-entry", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10732, name: "Process payroll"
// APQC PCF 8.0, element 10732, definition: "Handling reporting time, managing pay, and processing taxes from salaries. Pay employees. Withhold taxes. Confirm the correct funds are paid to the correct government agency. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for paying people and the taxes on their pay"
// Ours, printed from the slots below, definition: "Run the process for paying people and the taxes on their pay, so that paying people and the taxes on their pay comes out the same way each time, whoever does the work. What starts it is stated by the pay run record. What it takes in is stated by the time entry record, the people record and the tax registration record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the obligation record. What comes out is stated by the payment record and the payroll tax forms record. Whether it goes right is seen from the pay run record and the payment record. Who answers for it is stated by the element owners record. It starts when a person logs time, a pay period ends, a pay run is paid or a filing date on an obligation nears. It reads the service engagement, project, money account, connection, tax registration, obligation and people records. It is held to the time policy, decision rights, delegation and obligation records. The finance agent performs it. It writes the time entry, policy, pay run, journal entry and payment records. It records the payroll tax plan decision. It raises a request to file a return or report. It computes leave and utilization. It compiles payroll tax forms."
export const e9_5: Element = {
  id: "9.5", level: 2, parent: E9,
  pcf_id: 10732,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: PayRun, words: "paying people and the taxes on their pay" }, {
    start: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    uses: proposed([{ record: TimeEntry }, { record: People }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed([{ record: Payment }, { record: PayrollTaxFormsDocument }], TEMPLATE_DRAFT),
    watched: proposed([{ record: PayRun }, { record: Payment }], TEMPLATE_DRAFT),
    owner: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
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
