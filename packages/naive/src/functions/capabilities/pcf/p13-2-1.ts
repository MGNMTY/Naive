// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_2, E13_2_1 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PortfolioGovernanceDecision, PortfolioStrategyDecision } from "../../metamodel/owed-decisions.ts";
import { PortfolioViewDocument } from "../../metamodel/owed-documents.ts";
import { LongTermStrategy } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { InitiativeStartRequested, PortfolioReviewDue, ProjectProposed } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 16401, name: "Manage portfolio"
// APQC PCF 8.0, element 16401, definition: "Managing the business portfolio of the organization, including investments, holdings, products, businesses, and brands. Establish a portfolio strategy. Define portfolio governance. Monitor and control the portfolio."
export const e13_2_1: Element = {
  id: "13.2.1", level: 3, parent: E13_2,
  pcf_id: 16401,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: PortfolioStrategyDecision, type: "stored", place: "inside" },
    { record: PortfolioGovernanceDecision, type: "stored", place: "inside" },
    { record: PortfolioViewDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: LongTermStrategy, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: InitiativeStartRequested },
    { kind: "event", ref: ProjectProposed },
    { kind: "schedule", ref: PortfolioReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16402, name: "Establish portfolio strategy"
// APQC PCF 8.0, element 16402, definition: "Instituting the strategy for managing business portfolio. Create a systematic plan that defines the strategy for managing investments, holdings, products, businesses, and brands."
export const e13_2_1_1: Element = {
  id: "13.2.1.1", level: 4, parent: E13_2_1,
  pcf_id: 16402,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PortfolioStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_2_1 },
    { ref: LongTermStrategy, source: E13_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16403, name: "Define portfolio governance"
// APQC PCF 8.0, element 16403, definition: "Outlining the administration of business portfolio of the organization. Create and manage the rules and regulations regarding the business processes in order to identify, select, prioritize, and monitor portfolio components. Include a set of metrics to indicate the health and progress of the portfolio in the most vital area."
export const e13_2_1_2: Element = {
  id: "13.2.1.2", level: 4, parent: E13_2_1,
  pcf_id: 16403,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PortfolioGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PortfolioStrategyDecision, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16404, name: "Monitor and control portfolio"
// APQC PCF 8.0, element 16404, definition: "Overseeing and administering the business portfolio of the organization. Monitor all activities related to investments, holdings, products, businesses, and brands by effectively monitoring and supervising these activities."
export const e13_2_1_3: Element = {
  id: "13.2.1.3", level: 4, parent: E13_2_1,
  pcf_id: 16404,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: PortfolioViewDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: PortfolioStrategyDecision, place: "inside" },
    { record: PortfolioGovernanceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
