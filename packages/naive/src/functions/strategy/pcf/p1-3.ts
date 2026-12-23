// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { InvestmentPortfolio } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const KeepChangeOrStopDecision = owed("keep-change-or-stop", "decision", "a decision kind with no module yet", "keep, change or stop");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10016, name: "Develop and measure strategic initiatives"
// APQC PCF 8.0, element 10016, definition: "Managing strategic initiatives, from development through selection, execution, and evaluation. Conduct and oversee strategic projects supporting long-term objectives. Administer programs of strategic significance by developing such initiatives, select the most appropriate projects, and formulate measures to assess their impact."
// Ours, printed from the slots below, name: "Build and run the portfolio of strategic projects"
// Ours, printed from the slots below, definition: "Build and run the portfolio of strategic projects, so that money and time go to the strategic projects that serve the business best, and stop going to the rest. What is in it is stated by the strategic initiative record. Each is judged by the goal record, the stakeholder profile record and the money summary record. How much each one gets is stated by the strategic initiative record. How the whole is balanced is stated by the constraints record and the budget record. What leaves it, and why, is stated by the keep, change or stop decision. Who decides is stated by the decision rights record. It starts when the objectives are accepted, the customer experience roadmap changes, a candidate initiative is added, the candidate initiatives are scored, the budget changes, an initiative is selected, an initiative is selected and measured, the review date on an initiative falls due, a measure crosses a line or a review of an initiative decides change. It reads the customer experience strategy, long term strategy, validation plan, stakeholder profile, budget, validation pricing, constraints, team plan, goal, money summary, product market fit and bet records. It is held to the decision rights and exit criteria of the phase records. The strategy agent performs it. It writes the strategic initiative record. It records the keep, change or stop decision. It raises a request to inform and a request to start initiative. It computes initiative performance and execution review."
export const e1_3: Element = {
  id: "1.3", level: 2, parent: E1,
  pcf_id: 10016,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("build and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: StrategicInitiative, words: "strategic projects" }, {
    members: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    judged_by: proposed([{ record: Goal }, { record: StakeholderProfile }, { record: MoneySummary }], TEMPLATE_DRAFT),
    share: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    balance: proposed([{ record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    dropped: proposed({ decision: KeepChangeOrStopDecision }, TEMPLATE_DRAFT),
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
