// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_2, E1_2_2_1, E1_2_2_2, E1_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { StakeholderProfile } from "../../metamodel/owed-records.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { BetReviewDue, MissionAccepted } from "../../metamodel/owed-triggers.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ResearchSynthesis } from "../../../records/types/research-synthesis.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 10038, name: "Define and evaluate strategic options to achieve the mission"
// APQC PCF 8.0, element 10038, definition: "Assessing sets of strategic decisions designed to drive the organization's long-term objectives. Identify various strategies concerning core functional areas. Appraise strategic options in light of auxiliary decision frameworks that ensure smooth functioning, the advancement of functional efficiencies, and vitality. Involve senior management executives, especially strategy and/or business unit personnel, with need-based consultative assistance from professional services providers."
export const e1_2_2: Element = {
  id: "1.2.2", level: 3, parent: E1_2,
  pcf_id: 10038,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ValueProposition, type: "stored", place: "inside" },
    { record: Swot, type: "stored", place: "inside" },
    { record: Bet, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Product, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: VenturePhaseControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MissionAccepted },
    { kind: "schedule", ref: BetReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to drive the organization 's long - term objectives", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10047, name: "Define strategic options"
// APQC PCF 8.0, element 10047, definition: "Defining the various options available to achieve the goals highlighted in the mission statement. Delineate (in accordance with a predefined criteria) the various permutations of strategic decisions that would help the organization achieve the objectives outlined in Develop overall mission statement [10037]. Involve senior management and key strategy personnel, with timely help from professional services providers."
export const e1_2_2_1: Element = {
  id: "1.2.2.1", level: 4, parent: E1_2_2,
  pcf_id: 10047,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve the goals highlighted in the mission statement", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 18083, name: "Select partnerships and relationships to support the extended enterprise"
// APQC PCF 8.0, element 18083, definition: "Supporting the design, manufacture and distribution of product and services through the extended enterprise model. This is concerned with the strategic decisions on make vs buy, in house or out sourced. Senior Executives map out how they want to run their business. Make strategic choices as to whether to buy in components / sub-assemblies, run their own distribution fleet or contract out, own their dealerships or franchise out, etc. Strategize with partnerships. Collaborate design consideration at strategy level for automotive and procurement act within the Target Operating Model set at strategy level."
export const e1_2_2_1_1: Element = {
  id: "1.2.2.1.1", level: 5, parent: E1_2_2_1,
  pcf_id: 18083,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support the extended enterprise", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10048, name: "Assess and analyze impact of each option"
// APQC PCF 8.0, element 10048, definition: "Scoping and probing to study the impact of strategic options for fulfilling the organization's objectives. Estimate a measure of the impact effectuated by each set of strategic decisions, which comprise Define strategic options [10047]. Closely examine the consequences of each option."
export const e1_2_2_2: Element = {
  id: "1.2.2.2", level: 4, parent: E1_2_2,
  pcf_id: 10048,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Swot, type: "stored", place: "inside" },
    { record: Bet, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to study the impact of strategic options for fulfilling the organization 's objectives", DEFINITION_CUE, 0.98),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 13289, name: "Identify implications for key operating model business elements that require change"
// APQC PCF 8.0, element 13289, definition: "Determine impacts of elements such as staffing, skills, training, new markets, technology, or policies within operating model which needs change."
export const e1_2_2_2_1: Element = {
  id: "1.2.2.2.1", level: 5, parent: E1_2_2_2,
  pcf_id: 13289,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 13290, name: "Identify implications for key technology aspects"
// APQC PCF 8.0, element 13290, definition: "Determining key factors for technology ROI, benefits, architecture, etc."
export const e1_2_2_2_2: Element = {
  id: "1.2.2.2.2", level: 5, parent: E1_2_2_2,
  pcf_id: 13290,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21606, name: "Evaluate B2B options"
// APQC PCF 8.0, element 21606, definition: "Evaluating future business to business opportunities against past and current approaches and performance. Gather insights into what competitors and other similar organizations are doing and the needs, goals, and expectations of stakeholders and partners to understand potential future impact."
export const e1_2_2_3: Element = {
  id: "1.2.2.3", level: 4, parent: E1_2_2,
  pcf_id: 21606,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21607, name: "Evaluate B2C options"
// APQC PCF 8.0, element 21607, definition: "Evaluating future business to customer opportunities against past and current approaches and performance. Gather insights into what competitors and other similar organizations are doing and the needs, goals, and expectations of customers and partners to understand potential future impact."
export const e1_2_2_4: Element = {
  id: "1.2.2.4", level: 4, parent: E1_2_2,
  pcf_id: 21607,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21608, name: "Evaluate partner/alliance options"
// APQC PCF 8.0, element 21608, definition: "Evaluating partnership and alliance opportunities to deliver products/services. Understand existing product and market models in use across the markets you serve, evolving trends, and the cost/benefit of potential new/updated partnership/alliance options."
export const e1_2_2_5: Element = {
  id: "1.2.2.5", level: 4, parent: E1_2_2,
  pcf_id: 21608,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver products / services", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21609, name: "Evaluate IP acquisition options"
// APQC PCF 8.0, element 21609, definition: "Evaluating intellectual property acquisition options available to scale, modernize, and/or extend product/service reach. Understand the cost, risk, timing and lifecycle value of candidate acquisitions."
export const e1_2_2_6: Element = {
  id: "1.2.2.6", level: 4, parent: E1_2_2,
  pcf_id: 21609,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to scale , modernize , and/or extend product / service reach", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21610, name: "Evaluate innovation options"
// APQC PCF 8.0, element 21610, definition: "Evaluating innovation options to advance technology, products/services, and/or operational performance."
export const e1_2_2_7: Element = {
  id: "1.2.2.7", level: 4, parent: E1_2_2,
  pcf_id: 21610,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21611, name: "Evaluate sustainability options"
// APQC PCF 8.0, element 21611, definition: "Evaluating sustainability requirements, stakeholder expectations, and value proposition for options. Understand the potential activities and changes across environmental, social, and governance, the effort required, cost to implement, and benefits gained. The analysis should consider sustainable product/service lifecycles, operations, infrastructure, performance, and workforce."
export const e1_2_2_8: Element = {
  id: "1.2.2.8", level: 4, parent: E1_2_2,
  pcf_id: 21611,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19950, name: "Evaluate global support options"
// APQC PCF 8.0, element 19950, definition: "Evaluating options for global support services and functions. This should include structure, scale, adaptability to change, and alternative delivery models to balance cost, performance, and customer value."
export const e1_2_2_9: Element = {
  id: "1.2.2.9", level: 4, parent: E1_2_2,
  pcf_id: 19950,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19951, name: "Evaluate shared services options"
// APQC PCF 8.0, element 19951, definition: "Evaluating options for shared services and support functions. This should include structure, scale, adaptability to change, and alternative delivery models to balance cost, performance, and operational efficiencies."
export const e1_2_2_10: Element = {
  id: "1.2.2.10", level: 4, parent: E1_2_2,
  pcf_id: 19951,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14197, name: "Evaluate lean/continuous improvement options"
// APQC PCF 8.0, element 14197, definition: "Evaluating options to enhance and optimize processes and functional areas. Understand alternatives to strengthen business capabilities, enhance process efficiencies, and advance performance standards."
export const e1_2_2_11: Element = {
  id: "1.2.2.11", level: 4, parent: E1_2_2,
  pcf_id: 14197,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to strengthen business capabilities", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};
