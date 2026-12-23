// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { InvestmentPortfolio } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PortfolioGovernanceDecision = owed("portfolio-governance", "decision", "a decision kind with no module yet", "portfolio governance");
const PortfolioStrategyDecision = owed("portfolio-strategy", "decision", "a decision kind with no module yet", "portfolio strategy");

// APQC PCF 8.0, element 16400, name: "Manage portfolio, program, and project"
// APQC PCF 8.0, element 16400, definition: "Managing investments, holdings, products, businesses, and brands, along with the related projects that together constitute a program."
// Ours, printed from the slots below, name: "Manage the portfolio of projects and programs"
// Ours, printed from the slots below, definition: "Manage the portfolio of projects and programs, so that money and time go to the projects and programs that serve the business best, and stop going to the rest. What is in it is stated by the project record. Each is judged by the portfolio strategy decision. How much each one gets is stated by the project record. How the whole is balanced is stated by the portfolio strategy decision. What leaves it, and why, is stated by the project record and the portfolio governance decision. Who decides is stated by the decision rights record and the portfolio governance decision. It starts when Strategy selects a strategic initiative and asks to start it, a project is proposed, the portfolio review falls due, two or more projects share a goal, the program review falls due, a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the money summary, relationship, requirement, goal, strategic initiative, budget, team plan, people, metric reading and work item records. It is held to the long term strategy, portfolio governance and decision rights records. The capabilities agent performs it. It writes the project stakeholder register, project and metric records. It records the portfolio strategy, portfolio governance and project activation decisions. It raises a project resources request, an IT requirements request and a lesson learned request. It computes project performance. It compiles portfolio view, program performance report and project status report."
export const e13_2: Element = {
  id: "13.2", level: 2, parent: E13,
  pcf_id: 16400,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Project, words: "projects and programs" }, {
    members: proposed({ record: Project }, TEMPLATE_DRAFT),
    judged_by: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    share: proposed({ record: Project }, TEMPLATE_DRAFT),
    balance: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    dropped: proposed([{ record: Project }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
    settled_by: proposed([{ record: DecisionRights }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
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
