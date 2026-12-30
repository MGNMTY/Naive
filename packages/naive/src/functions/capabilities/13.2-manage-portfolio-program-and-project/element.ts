import { E13 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { PortfolioGovernanceDecision, PortfolioStrategyDecision } from "../../shared/owed.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Project } from "../../../records/types/project.record.ts";

// APQC PCF 8.0, element 16400, name: "Manage portfolio, program, and project"
// APQC PCF 8.0, element 16400, definition: "Managing investments, holdings, products, businesses, and brands, along with the related projects that together constitute a program."
// Ours, printed from the slots below, name: "Manage the portfolio of projects and programs"
// Ours, printed from the slots below, definition: "Manage the portfolio of projects and programs, so that money and time go to the projects and programs that serve the business best, and stop going to the rest. What is in it is stated by the project record. Each is judged by the portfolio strategy decision. How much each one gets is stated by the project record. How the whole is balanced is stated by the portfolio strategy decision. What leaves it, and why, is stated by the project record and the portfolio governance decision. Who decides is stated by the decision rights record and the portfolio governance decision. It starts when Strategy selects a strategic initiative and asks to start it, a project is proposed, the portfolio review falls due, two or more projects share a goal, the program review falls due, a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the money summary, relationship, requirement, goal, strategic initiative, budget, team plan and people records. It is held to the long term strategy, portfolio governance and decision rights records. The capabilities agent performs it. It writes the process, project stakeholder register, project, performance assessment, metric, project step, decision record, request and metric reading records. It records the portfolio strategy, portfolio governance and project activation decisions. It raises a project resources request, an IT requirements request and a lesson learned request. It compiles portfolio view, program performance report and project status report."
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
