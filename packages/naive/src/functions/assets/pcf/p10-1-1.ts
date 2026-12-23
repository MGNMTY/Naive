// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_1, E10_1_1, E10_1_3, E10_1_4, E10_3_2, E10_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { BusinessEnvironment, DecisionTemplate, RequirementTemplate, StrategyTemplate, VisionTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../records/types/property-option.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const BuildBuyOrLeaseDecision = owed("build-buy-or-lease", "decision", "a decision kind with no module yet", "build, buy or lease");
const PropertyStrategy = owed("property-strategy", "record-type", "the function views name it; its schema is not built");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const InitiativeChanged = owed("initiative-changed", "trigger", "an event with no module yet", "a strategic initiative changes");
const SpacePositionMissingAtIntake = owed("space-position-missing-at-intake", "trigger", "an event with no module yet", "intake finds no position on space");
const TeamPlanChanged = owed("team-plan-changed", "trigger", "an event with no module yet", "the team plan changes");

// APQC PCF 8.0, element 10941, name: "Develop property strategy and long term vision"
// APQC PCF 8.0, element 10941, definition: "Strategizing a long-term vision for managing properties. Prepare strategies and a long- term vision for managing purchased/retained properties."
// Ours, printed from the slots below, name: "Develop the strategy for where the business works in the years ahead"
// Ours, printed from the slots below, definition: "Develop the strategy for where the business works in the years ahead, so that the separate choices about where the business works in the years ahead pull the same way. The goal it serves is stated by the goal record and the strategic initiative record. What stands in the way is stated by the property strategy record. The approach chosen is stated by the build, buy or lease decision. What it chooses not to do is stated by the build, buy or lease decision. Why it should work is stated by the property strategy record and the property option record. Whether it works is seen from the property option record. It is settled, and changed, only by the decision rights record. Its other object is the vision of the places the business will work from in the long term, so that anyone who chooses for the places the business will work from in the long term can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the property strategy record. The date it is meant for is stated by the property strategy record. Why this end was chosen is stated by the goal record, the strategic initiative record and the team plan record. How it is seen to come closer is the lease record. It is settled, and changed, only by the decision rights record. It starts when a goal changes, a strategic initiative changes, the team plan changes or intake finds no position on space. It reads the goal, strategic initiative, team plan, budget, lease and fixed asset records. It is held to the decision rights, publication policy and venture phase records. The assets agent performs it. It writes the property strategy and property option records. It records the build, buy or lease decision."
export const e10_1_1: Element = {
  id: "10.1.1", level: 3, parent: E10_1,
  pcf_id: 10941,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: PropertyStrategy, words: "where the business works in the years ahead" }, {
    end: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    approach: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: PropertyStrategy }, { record: PropertyOption }], TEMPLATE_DRAFT),
    progress: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(VisionTemplate, { of: PropertyStrategy, words: "the places the business will work from in the long term" }, {
      end_state: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
      horizon: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
      grounds: proposed([{ record: Goal }, { record: StrategicInitiative }, { record: TeamPlan }], TEMPLATE_DRAFT),
      progress: proposed({ record: Lease }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: BuildBuyOrLeaseDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: InitiativeChanged },
    { kind: "event", ref: TeamPlanChanged },
    { kind: "event", ref: SpacePositionMissingAtIntake },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_1_4,"kind":"control"},{"to":E10_1_3,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E10_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10955, name: "Confirm alignment of property requirements with business strategy"
// APQC PCF 8.0, element 10955, definition: "Creating alignment between the requirement of properties and the overall business strategy. This process requires the organization to align the requirement of properties in accordance with its business strategies of the organization."
// Ours, printed from the slots below, name: "Confirm each requirement of a place to work that a goal calls for"
// Ours, printed from the slots below, definition: "Confirm each requirement of a place to work that a goal calls for, so that whoever makes a place to work that a goal calls for, and whoever checks it, mean the same thing by done. What must hold is stated by the property strategy record. Where it comes from is stated by the goal record, the strategic initiative record and the team plan record. What must meet it is stated by the property option record. By when it must hold is stated by the goal record and the strategic initiative record. That it holds is shown by the property option record. It is changed or dropped only by the decision rights record. It starts when a goal changes, a strategic initiative changes, the team plan changes or intake finds no position on space. It reads the goal, strategic initiative and team plan records. It is held to the decision rights, publication policy and venture phase records. The assets agent performs it. It writes the property strategy record."
export const e10_1_1_1: Element = {
  id: "10.1.1.1", level: 4, parent: E10_1_1,
  pcf_id: 10955,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: PropertyStrategy, words: "a place to work that a goal calls for" }, {
    must_hold: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: StrategicInitiative }, { record: TeamPlan }], TEMPLATE_DRAFT),
    met_by: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    due: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    check: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PropertyStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10956, name: "Appraise the external environment"
// APQC PCF 8.0, element 10956, definition: "Evaluating the impact of the external environment. Evaluate the circumstances, objects, events, and aspects surrounding an organization that affects its actions and selections and that recognizes its opportunities and risks."
// Ours, printed from the slots below, name: "Appraise the business environment in the market for places to rent or buy"
// Ours, printed from the slots below, definition: "Appraise the business environment in the market for places to rent or buy, so that the business sees what in the market for places to rent or buy can help or hinder its objectives, early enough to act on it. The conditions now are stated by the property strategy record. Which way each condition moves is stated by nothing, because rents are read on one date, and nothing says which way they are moving. What each could do to the business is stated by the property option record. What shows that it is so is stated by the property strategy record. What the business does about it is stated by the build, buy or lease decision. When it is read again is stated by nothing, because no record sets a date to read the rents again. It starts when a goal changes, a strategic initiative changes, the team plan changes or intake finds no position on space. It reads the property strategy record. It is held to the publication policy record. The assets agent performs it. It writes the property strategy record."
export const e10_1_1_2: Element = {
  id: "10.1.1.2", level: 4, parent: E10_1_1,
  pcf_id: 10956,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("appraise", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: PropertyStrategy, words: "the market for places to rent or buy" }, {
    conditions: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    direction: proposed({ none: "rents are read on one date, and nothing says which way they are moving" }, TEMPLATE_DRAFT),
    effect: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    evidence: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record sets a date to read the rents again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PropertyStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: PropertyStrategy, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10957, name: "Determine build, buy, or lease decision"
// APQC PCF 8.0, element 10957, definition: "Deciding whether to buy or build properties. Study the market forces about property prices and cost of construction in order to take decisions based on the market research."
// Ours, printed from the slots below, name: "Make the decision about whether to build, buy or lease a place, or work without one"
// Ours, printed from the slots below, definition: "Make the decision about whether to build, buy or lease a place, or work without one, so that the choice about whether to build, buy or lease a place, or work without one is made once, by the one who may make it, for reasons that can be read later. The question is stated by the property strategy record. What could be chosen is stated by the property option record. The options are judged by the property strategy record and the budget record. What is known about each option is stated by the property option record and the lease record. Who may decide is stated by the decision rights record. What follows from it is stated by the build, buy or lease decision. It starts when the property strategy record is written. It reads the property strategy, budget, lease and fixed asset records. It is held to the decision rights record. The founder performs it. It writes the property option record. It records the build, buy or lease decision."
export const e10_1_1_3: Element = {
  id: "10.1.1.3", level: 4, parent: E10_1_1,
  pcf_id: 10957,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PropertyOption, words: "whether to build, buy or lease a place, or work without one" }, {
    question: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    options: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PropertyStrategy }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: PropertyOption }, { record: Lease }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: BuildBuyOrLeaseDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
