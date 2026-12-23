// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8, E8_2_1_6, E8_2_6_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItAlignmentComputation = owed("it-alignment", "computation", "a computation with no module yet");
const ItPortfolioValueComputation = owed("it-portfolio-value", "computation", "a computation with no module yet");
const ServiceManagementStrategyDecision = owed("service-management-strategy", "decision", "a decision kind with no module yet", "service management strategy");
const TechnologyStrategyDecision = owed("technology-strategy", "decision", "a decision kind with no module yet", "technology strategy");

// APQC PCF 8.0, element 20652, name: "Develop and manage IT business strategy"
// APQC PCF 8.0, element 20652, definition: "Handling the business of IT. Create a organization-wide strategy for the IT function. Define the organization's IT architecture. Manage the IT portfolio. Research and innovate in the field of IT. Assess and convey the performance and the value of the IT function."
// Ours, printed from the slots below, name: "Develop the strategy for IT"
// Ours, printed from the slots below, definition: "Develop the strategy for IT, so that the separate choices about IT pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record and the constraints record. The approach chosen is stated by the technology strategy decision and the service management strategy decision. What it chooses not to do is stated by the technology strategy decision. Why it should work is stated by the technology strategy decision. Whether it works is seen from it alignment, which activity 8.2.1.6 computes and it portfolio value, which activity 8.2.6.2 computes. It is settled, and changed, only by the decision rights record. It starts when a goal changes, a strategic initiative changes, the yearly review falls due, a business case is decided, a technology concept is promoted, the budget changes, a technology strategy is decided, a design asks for an exception to the architecture principles, the intake of a new business is finished, the services in the catalog change kind, IT spend crosses a line, a period ends, a project closes, the strategic intelligence on technology names a concept or a technology research review falls due. It reads the strategic initiative, constraints, venture data model, configuration item, process, support policy, spend register, it service performance, connection, budget, service, goal, bet and industry anatomy records. It is held to the venture phase and decision rights records. The IT agent performs it. It writes the project, architecture principle and control records. It records the technology strategy, IT value criteria, service management strategy, IT measures and allocation, portfolio adjustment and promote concept decisions. It raises a resources request and a policy exception request. It computes it alignment, it performance, it spend and it portfolio value. It compiles IT performance report."
export const e8_2: Element = {
  id: "8.2", level: 2, parent: E8,
  pcf_id: 20652,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: TechnologyStrategyDecision, words: "IT" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Swot }, { record: Constraints }], TEMPLATE_DRAFT),
    approach: proposed([{ decision: TechnologyStrategyDecision }, { decision: ServiceManagementStrategyDecision }], TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: ItAlignmentComputation, from: E8_2_1_6 }, { computed: ItPortfolioValueComputation, from: E8_2_6_2 }], TEMPLATE_DRAFT),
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
