// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { TaxTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TaxReturnDocument = owed("tax-return", "document-kind", "a document kind with no module yet", "tax return");

// APQC PCF 8.0, element 10736, name: "Manage taxes"
// APQC PCF 8.0, element 10736, definition: "Estimating the organization's periodic tax liabilities. Ensure that appropriate taxing authorities receive tax return filings and payments when due. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the taxes on all that the business earns, pays and owns"
// Ours, printed from the slots below, definition: "Manage the taxes on all that the business earns, pays and owns, so that the right tax on all that the business earns, pays and owns is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the journal entry record. How much is owed is stated by the tax return record. When it is filed and paid is stated by the tax registration record and the obligation record. The figure is proved by the journal entry record and the invoice record. The return is signed only by the decision rights record. It starts when the intake of a new business is finished, sales, staff or a legal entity start in a new tax jurisdiction, the year starts, the filing date on a tax obligation nears or a period ends. It reads the ownership, industry anatomy, product, people, forecast, customer account, invoice, pay run, fixed-asset tax schedule and obligation records. It is held to the decision rights and obligation records. The finance agent performs it. It writes the tax registration and journal entry records. It records the tax strategy and tax planning decisions. It raises a request to record the obligation a tax registration creates and a request to file a return or report. It computes tax compliance. It compiles tax return."
export const e9_9: Element = {
  id: "9.9", level: 2, parent: E9,
  pcf_id: 10736,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(TaxTemplate, { of: TaxRegistration, words: "all that the business earns, pays and owns" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    amount: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    due: proposed([{ record: TaxRegistration }, { record: Obligation }], TEMPLATE_DRAFT),
    proof: proposed([{ record: JournalEntry }, { record: Invoice }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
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
