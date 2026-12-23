// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_3, E1_2_6_3 } from "./handles.ts";
import { E8_7_6 } from "../../it/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { CorporateTransaction } from "../../../records/types/corporate-transaction.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../records/types/exit.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ObjectivePerformanceComputation = owed("objective-performance", "computation", "a computation with no module yet");
const PartnerResultsComputation = owed("partner-results", "computation", "a computation with no module yet");
const SustainedPerformanceComputation = owed("sustained-performance", "computation", "a computation with no module yet");
const StrategicPlanDocument = owed("strategic-plan", "document-kind", "a document kind with no module yet", "strategic plan");
const SustainabilityStatementDocument = owed("sustainability-statement", "document-kind", "a document kind with no module yet", "sustainability statement");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ValuePropositionAccepted = owed("value-proposition-accepted", "trigger", "an event with no module yet", "the value proposition is accepted");

// APQC PCF 8.0, element 10039, name: "Set/Develop long-term enterprise strategy"
// APQC PCF 8.0, element 10039, definition: "Developing a strategy for the achievement of business goals over the distant future. Adopt one of the strategic options for realizing its mission over the long term. Enlist senior management executives, comprising strategy and/or business unit personnel."
// Ours, printed from the slots below, name: "Set the strategy for the years ahead in every area of the business"
// Ours, printed from the slots below, definition: "Set the strategy for the years ahead in every area of the business, so that the separate choices about the years ahead in every area of the business pull the same way. The goal it serves is stated by the mission record and the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record and the exit record. What it chooses not to do is stated by the value proposition record and the exit record. Why it should work is stated by the value proposition record and the bet record. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the founder agreement record and the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, bet, mission, goal and ownership records. It is held to the founder agreement and decision rights records. The strategy agent performs it. It writes the long term strategy and exit records. It compiles strategic plan."
export const e1_2_3: Element = {
  id: "1.2.3", level: 3, parent: E1_2,
  pcf_id: 10039,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "the years ahead in every area of the business" }, {
    end: proposed([{ record: Mission }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed([{ record: LongTermStrategy }, { record: Exit }], TEMPLATE_DRAFT),
    gives_up: proposed([{ record: ValueProposition }, { record: Exit }], TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValueProposition }, { record: Bet }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: FounderAgreement }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LongTermStrategy, type: "stored", place: "inside" },
    { record: Exit, type: "stored", place: "inside" },
    { record: StrategicPlanDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Ownership, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FounderAgreement, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ValuePropositionAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E8_7_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16803, name: "Develop partner/alliance strategy"
// APQC PCF 8.0, element 16803, definition: "Defining direction and plan objectives for external relationships and partnering with other companies to deliver product/services. Focus on creating a vision and strategic objectives and culminate in creating measures for the strategic alliance or partnership."
// Ours, printed from the slots below, name: "Develop the strategy for partners and alliances"
// Ours, printed from the slots below, definition: "Develop the strategy for partners and alliances, so that the separate choices about partners and alliances pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record. Whether it works is seen from partner results, which activity 3.5.5.3 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, mission and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_1: Element = {
  id: "1.2.3.1", level: 4, parent: E1_2_3,
  pcf_id: 16803,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Partner, words: "partners and alliances" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PartnerResultsComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14189, name: "Develop sustainability strategy"
// APQC PCF 8.0, element 14189, definition: "Formulating strategic options that create opportunities for the sustenance and prosperity of the business in the long run. Go beyond business longevity to consider alternate strategies that allow the organizations preservation of vitality over time. Earmark resources and target processes, the former of which are dedicated to the absorption of sustainable practices in the latter."
// Ours, printed from the slots below, name: "Develop the strategy for lasting for years without harming people or the environment"
// Ours, printed from the slots below, definition: "Develop the strategy for lasting for years without harming people or the environment, so that the separate choices about lasting for years without harming people or the environment pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the values record. Why it should work is stated by the value proposition record. Whether it works is seen from the sustainability statement record. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, mission and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_2: Element = {
  id: "1.2.3.2", level: 4, parent: E1_2_3,
  pcf_id: 14189,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "lasting for years without harming people or the environment" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Values }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to consider alternate strategies that allow the organizations preservation of vitality over time", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16805, name: "Develop merger/demerger/acquisition/exit strategy"
// APQC PCF 8.0, element 16805, definition: "Defining a strategy for corporate development. Include providing a framework for evaluating merger and acquisition candidates; and planning for a value creation through merging/demerging with a company, acquiring a company, or exiting from an already merged/acquired company."
// Ours, printed from the slots below, name: "Develop the strategy for buying, joining, splitting off or selling a business"
// Ours, printed from the slots below, definition: "Develop the strategy for buying, joining, splitting off or selling a business, so that the separate choices about buying, joining, splitting off or selling a business pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the ownership record. The approach chosen is stated by the exit record. What it chooses not to do is stated by the exit record. Why it should work is stated by the value proposition record and the exit record. Whether it works is seen from the corporate transaction record. It is settled, and changed, only by the founder agreement record and the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, goal and ownership records. It is held to the founder agreement and decision rights records. The strategy agent performs it. It writes the exit record."
export const e1_2_3_3: Element = {
  id: "1.2.3.3", level: 4, parent: E1_2_3,
  pcf_id: 16805,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Exit, words: "buying, joining, splitting off or selling a business" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Ownership }, TEMPLATE_DRAFT),
    approach: proposed({ record: Exit }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Exit }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValueProposition }, { record: Exit }], TEMPLATE_DRAFT),
    progress: proposed({ record: CorporateTransaction }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: FounderAgreement }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: FounderAgreement, source: E1_2_3 },
    { ref: DecisionRights, source: E1_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19952, name: "Develop innovation strategy"
// APQC PCF 8.0, element 19952, definition: "Developing a plan and vision to encourage advancements in technology or product/services. Create a roadmap for changing or innovating the business model to make business operations more competitive. Set up new R&D services for changing or bringing new value propositions, services, production processes, and invention of technology not previously used by competitors etc."
// Ours, printed from the slots below, name: "Develop the strategy for new technology, products and ways of working"
// Ours, printed from the slots below, definition: "Develop the strategy for new technology, products and ways of working, so that the separate choices about new technology, products and ways of working pull the same way. The goal it serves is stated by the mission record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record and the bet record. Whether it works is seen from the bet record. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, bet and mission records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_4: Element = {
  id: "1.2.3.4", level: 4, parent: E1_2_3,
  pcf_id: 19952,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "new technology, products and ways of working" }, {
    end: proposed({ record: Mission }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValueProposition }, { record: Bet }], TEMPLATE_DRAFT),
    progress: proposed({ record: Bet }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Mission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to encourage advancements in technology or product / services", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19950, name: "Develop global support strategy"
// APQC PCF 8.0, element 19950, definition: "Developing a plan to deploy support services and support functions throughout the organization globally. Arrange the organizations functional support areas to create efficiencies of scale in the delivery of support services, globally."
// Ours, printed from the slots below, name: "Develop the strategy for support work across countries"
// Ours, printed from the slots below, definition: "Develop the strategy for support work across countries, so that the separate choices about support work across countries pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_5: Element = {
  id: "1.2.3.5", level: 4, parent: E1_2_3,
  pcf_id: 19950,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "support work across countries" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create efficiencies of scale in the delivery of support services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19951, name: "Develop shared services strategy"
// APQC PCF 8.0, element 19951, definition: "Charting a plan to leverage internal services and support functions throughout the organization. Delineate a framework of parameters and criteria to selectively filter service areas for inclusion among the organization’s common resources. Arrange the organizations functional areas to create efficiencies of scale in the delivery of internal services."
// Ours, printed from the slots below, name: "Develop the strategy for support work shared between parts of the business"
// Ours, printed from the slots below, definition: "Develop the strategy for support work shared between parts of the business, so that the separate choices about support work shared between parts of the business pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_6: Element = {
  id: "1.2.3.6", level: 4, parent: E1_2_3,
  pcf_id: 19951,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "support work shared between parts of the business" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create efficiencies of scale in the delivery of internal services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14197, name: "Develop lean/continuous improvement strategy"
// APQC PCF 8.0, element 14197, definition: "Developing strategies for the optimization of processes and the improvement of functional areas in order to improve the bottom line. Create a road map of decision choices that would allow the organization to continuously enhance process efficiencies and advance performance standards."
// Ours, printed from the slots below, name: "Develop the strategy for making the work faster, cheaper and better year after year"
// Ours, printed from the slots below, definition: "Develop the strategy for making the work faster, cheaper and better year after year, so that the separate choices about making the work faster, cheaper and better year after year pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the long term strategy record. What it chooses not to do is stated by the value proposition record. Why it should work is stated by the value proposition record. Whether it works is seen from sustained performance, which activity 13.4.4.1 computes. It is settled, and changed, only by the decision rights record. It starts when the value proposition is accepted. It reads the value proposition and goal records. It is held to the decision rights record. The strategy agent performs it. It writes the long term strategy record."
export const e1_2_3_7: Element = {
  id: "1.2.3.7", level: 4, parent: E1_2_3,
  pcf_id: 14197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: LongTermStrategy, words: "making the work faster, cheaper and better year after year" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    progress: proposed({ computed: SustainedPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LongTermStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("improve the bottom line", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
