// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_1, E10_1_1, E10_1_3, E10_1_4, E10_3_2, E10_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { BuildBuyOrLeaseDecision } from "../../metamodel/owed-decisions.ts";
import { PropertyStrategy } from "../../metamodel/owed-records.ts";
import { AssetsAgent, Founder } from "../../metamodel/owed-roles.ts";
import { GoalChanged, InitiativeChanged, SpacePositionMissingAtIntake, TeamPlanChanged } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../records/types/property-option.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10941, name: "Develop property strategy and long term vision"
// APQC PCF 8.0, element 10941, definition: "Strategizing a long-term vision for managing properties. Prepare strategies and a long- term vision for managing purchased/retained properties."
export const e10_1_1: Element = {
  id: "10.1.1", level: 3, parent: E10_1,
  pcf_id: 10941,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_1_4,"kind":"control"},{"to":E10_1_3,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E10_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10955, name: "Confirm alignment of property requirements with business strategy"
// APQC PCF 8.0, element 10955, definition: "Creating alignment between the requirement of properties and the overall business strategy. This process requires the organization to align the requirement of properties in accordance with its business strategies of the organization."
export const e10_1_1_1: Element = {
  id: "10.1.1.1", level: 4, parent: E10_1_1,
  pcf_id: 10955,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PropertyStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10956, name: "Appraise the external environment"
// APQC PCF 8.0, element 10956, definition: "Evaluating the impact of the external environment. Evaluate the circumstances, objects, events, and aspects surrounding an organization that affects its actions and selections and that recognizes its opportunities and risks."
export const e10_1_1_2: Element = {
  id: "10.1.1.2", level: 4, parent: E10_1_1,
  pcf_id: 10956,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("appraise", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PropertyStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: PropertyStrategy, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10957, name: "Determine build, buy, or lease decision"
// APQC PCF 8.0, element 10957, definition: "Deciding whether to buy or build properties. Study the market forces about property prices and cost of construction in order to take decisions based on the market research."
export const e10_1_1_3: Element = {
  id: "10.1.1.3", level: 4, parent: E10_1_1,
  pcf_id: 10957,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
