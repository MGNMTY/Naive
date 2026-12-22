// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_4_1_3, E3_5, E3_5_1_6 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PipelineComputation = owed("pipeline", "computation", "a computation with no module yet");
const SalesForecastComputation = owed("sales-forecast", "computation", "a computation with no module yet");
const AllianceProgramDecision = owed("alliance-program", "decision", "a decision kind with no module yet", "alliance program");
const SalesResourceAllocationDecision = owed("sales-resource-allocation", "decision", "a decision kind with no module yet", "sales resource allocation");

// APQC PCF 8.0, element 10103, name: "Develop sales strategy"
// APQC PCF 8.0, element 10103, definition: "Developing concrete plans for guiding and providing support to the sales function. Chart a road map for the sales function, including an analysis of historical sales data to create forecasts for anticipated sales, forming sales targets, forging partnerships with other economic agents to boost sales, devising a budget for this function, and determining metrics to measure customer management activities as well as progress in achieving sales targets."
// Ours, printed from the slots below, name: "Develop the strategy for selling"
// Ours, printed from the slots below, definition: "Develop the strategy for selling, so that the separate choices about selling pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the competitor record. The approach chosen is stated by the alliance program decision and the sales resource allocation decision. What it chooses not to do is stated by the segment record. Why it should work is stated by sales forecast, which activity 3.4.1.3 computes. Whether it works is seen from pipeline, which activity 3.5.1.6 computes and the sales order record. It is settled, and changed, only by the decision rights record. It starts when a period starts, the pipeline changes past a line, a partner channel is selected, a major customer is named, Finance opens a budget period, a goal changes, the sales forecast is computed, a segment becomes primary or the customer measures stop explaining results. It reads the channel, competitor, obligation, risk, sales order, budget, market share, money summary, goal, product, opportunity, segment, stakeholder profile, support case and product market fit records. It is held to the publication policy and decision rights records and the rule that a forecast counts only opportunities whose buyer, criteria and pain are known. The marketing and sales agent performs it. It writes the partner agreement, relationship, customer account and campaign records. It records the alliance program, sales measures and customer management measures decisions. It raises a sales budget line request and a sales goals request. It computes sales forecast and sales budget proposal. It compiles trade calendar."
export const e3_4: Element = {
  id: "3.4", level: 2, parent: E3,
  pcf_id: 10103,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: E3_5, words: "selling" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    approach: proposed([{ decision: AllianceProgramDecision }, { decision: SalesResourceAllocationDecision }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Segment }, TEMPLATE_DRAFT),
    grounds: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: PipelineComputation, from: E3_5_1_6 }, { record: SalesOrder }], TEMPLATE_DRAFT),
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
