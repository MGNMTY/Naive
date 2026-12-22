// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_4_1_4, E9_4_2_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { InvestmentPortfolio } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalJustificationComputation = owed("capital-justification", "computation", "a computation with no module yet");
const CapitalProjectReturnComputation = owed("capital-project-return", "computation", "a computation with no module yet");
const CapitalProjectDecision = owed("capital-project", "decision", "a decision kind with no module yet", "capital project");
const CapitalPlan = owed("capital-plan", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10731, name: "Manage fixed-asset project accounting"
// APQC PCF 8.0, element 10731, definition: "Managing accounts for large funds-invested projects. Manage and account for fixed assets projects (capital projects), which required significant capital investments over many years. Suggested KPIs"
// Ours, printed from the slots below, name: "Fund and track the portfolio of projects that build or buy lasting assets"
// Ours, printed from the slots below, definition: "Fund and track the portfolio of projects that build or buy lasting assets, so that money and time go to the projects that build or buy lasting assets that serve the business best, and stop going to the rest. What is in it is stated by the project record. Each is judged by capital justification, which activity 9.4.1.4 computes and capital project return, which activity 9.4.2.5 computes. How much each one gets is stated by the budget record and the project record. How the whole is balanced is stated by the capital plan record. What leaves it, and why, is stated by the capital project decision. Who decides is stated by the decision rights record. It starts when a project is proposed, an asset purchase is proposed or a capital project is approved. It reads the lease, goal, strategic initiative, forecast, project, purchase order, fixed asset, invoice and payment records. It is held to the capital investment policy and decision rights records. The finance agent performs it. It writes the budget, policy, journal entry and ledger account records. It records the capital project decision. It raises a request to open project and a request to register asset. It computes capital justification, capital project spend and capital project return."
export const e9_4: Element = {
  id: "9.4", level: 2, parent: E9,
  pcf_id: 10731,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("fund and track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Project, words: "projects that build or buy lasting assets" }, {
    members: proposed({ record: Project }, TEMPLATE_DRAFT),
    judged_by: proposed([{ computed: CapitalJustificationComputation, from: E9_4_1_4 }, { computed: CapitalProjectReturnComputation, from: E9_4_2_5 }], TEMPLATE_DRAFT),
    share: proposed([{ record: Budget }, { record: Project }], TEMPLATE_DRAFT),
    balance: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    dropped: proposed({ decision: CapitalProjectDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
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
