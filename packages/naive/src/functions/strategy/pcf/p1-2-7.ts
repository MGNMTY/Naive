// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2, E1_2_7, E1_2_7_3 } from "./handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, CompetenceTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { ValidationTeam } from "../../../records/types/validation-team.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProductPerformanceComputation = owed("product-performance", "computation", "a computation with no module yet");
const BusinessUnitStrategyViewDocument = owed("business-unit-strategy-view", "document-kind", "a document kind with no module yet", "business-unit strategy view");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const RefineUnitRequest = owed("refine-unit", "request", "a request kind with no module yet", "refine unit");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const ProductLineAdded = owed("product-line-added", "trigger", "an event with no module yet", "a product line is added");

// APQC PCF 8.0, element 10043, name: "Formulate business unit strategies"
// APQC PCF 8.0, element 10043, definition: "Charting a strategic course for business units in order to leverage opportunities, sidestep hurdles, and create synergies among each other. Create strategic road maps for the organization's units--in light of their individual resources and requirements, as well as their relationships with other business units--to achieve organizational goals."
// Ours, printed from the slots below, name: "Draw up the strategy for each product line"
// Ours, printed from the slots below, definition: "Draw up the strategy for each product line, so that the separate choices about each product line pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the business-unit strategy view record. What it chooses not to do is stated by nothing, because no record says what a product line chooses not to do. Why it should work is stated by the product capability record and the stakeholder profile record. Whether it works is seen from product performance, which activity 2.1.1.1 computes. It is settled, and changed, only by the decision rights record. It starts when a goal changes or a product line is added. It reads the goal, product, product capability, stakeholder profile and money summary records. The strategy agent performs it. It raises a request to refine unit. It compiles business-unit strategy view."
export const e1_2_7: Element = {
  id: "1.2.7", level: 3, parent: E1_2,
  pcf_id: 10043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Product, words: "each product line" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: BusinessUnitStrategyViewDocument }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says what a product line chooses not to do" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ProductCapability }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" },
    { record: RefineUnitRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: ProductLineAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve organizational goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19956, name: "Analyze business unit strategies"
// APQC PCF 8.0, element 19956, definition: "Assessing the performance of a business unit against set organizational goals which are based on pre-defined metrics collected through various business unit operations."
// Ours, printed from the slots below, name: "Carry out the assessment of each product line's strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of each product line's strategy, so that whether each product line's strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the business-unit strategy view record. It is held against the goal record. The evidence is stated by the money summary record. What was found is stated by the business-unit strategy view record. Who judges is stated by the role record. What is done about it is stated by a request to refine unit that activity 1.2.7.3 raises. It starts when a goal changes or a product line is added. It reads the goal, product and money summary records. The strategy agent performs it. It compiles business-unit strategy view."
export const e1_2_7_1: Element = {
  id: "1.2.7.1", level: 4, parent: E1_2_7,
  pcf_id: 19956,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "each product line's strategy" }, {
    of: proposed([{ record: Product }, { record: BusinessUnitStrategyViewDocument }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    found: proposed({ record: BusinessUnitStrategyViewDocument }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ request: RefineUnitRequest, raised_by: E1_2_7_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19957, name: "Identify core competency for each business unit"
// APQC PCF 8.0, element 19957, definition: "Determining the resources and skills of each business unit based on knowledge and technical capacity. Enable business units to meet customer needs and grow in a competitive marketplace."
// Ours, printed from the slots below, name: "Identify each competence of each product line"
// Ours, printed from the slots below, definition: "Identify each competence of each product line, so that the business knows what each product line can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the product capability record. The result it reaches is stated by the product capability record and the stakeholder profile record. It has been shown by the value proposition record. What keeps others from copying it is stated by the value proposition record. It rests on the product record and the validation team record. It is kept up by nothing, because no record says how what a product line does best is kept up. It starts when a goal changes or a product line is added. It reads the product, product capability and stakeholder profile records. The strategy agent performs it. It compiles business-unit strategy view."
export const e1_2_7_2: Element = {
  id: "1.2.7.2", level: 4, parent: E1_2_7,
  pcf_id: 19957,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: Product, words: "each product line" }, {
    holder: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    result: proposed([{ record: ProductCapability }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    proof: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Product }, { record: ValidationTeam }], TEMPLATE_DRAFT),
    upkeep: proposed({ none: "no record says how what a product line does best is kept up" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet customer needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19958, name: "Refine business unit strategies in support of organizational strategy"
// APQC PCF 8.0, element 19958, definition: "Evaluating existing business unit strategy based on the company's strategy and eliminate unwanted/unnecessary resources/elements and re-consider necessary resources to meet the overall company's strategy."
// Ours, printed from the slots below, name: "Ask for each change to a product line's strategy"
// Ours, printed from the slots below, definition: "Ask for each change to a product line's strategy, so that a product line's strategy is altered on purpose, and what depended on the old way still works. What is altered is stated by a request to refine unit that activity 1.2.7.3 raises. Why it is made is stated by the goal record and the business-unit strategy view record. Whom and what it touches is stated by the product record and the product capability record. What could go wrong is stated by nothing, because no record says what a change to a product line could break. How it is undone is stated by nothing, because no record says how a change to a product line is undone. It is approved only by the decision rights record. That it took hold is shown by the business-unit strategy view record. It starts when the business-unit strategy view record is written. It reads the business-unit strategy view and goal records. The strategy agent performs it. It raises a request to refine unit."
export const e1_2_7_3: Element = {
  id: "1.2.7.3", level: 4, parent: E1_2_7,
  pcf_id: 19958,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "a product line's strategy" }, {
    from_to: proposed({ request: RefineUnitRequest, raised_by: E1_2_7_3 }, TEMPLATE_DRAFT),
    reason: proposed([{ record: Goal }, { record: BusinessUnitStrategyViewDocument }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a change to a product line could break" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change to a product line is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: BusinessUnitStrategyViewDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RefineUnitRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessUnitStrategyViewDocument, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet the overall company 's strategy", DEFINITION_CUE, 0.85),
  arrows: derived(readersOfWhatItWrites),
};
