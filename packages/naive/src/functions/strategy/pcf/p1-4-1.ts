// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1, E1_4, E1_4_1, E1_4_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision } from "../../metamodel/owed-decisions.ts";
import { StakeholderProfile } from "../../metamodel/owed-records.ts";
import { Founder, StrategyAgent } from "../../metamodel/owed-roles.ts";
import { ValuePropositionAccepted } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationSolution } from "../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 20945, name: "Develop business models"
// APQC PCF 8.0, element 20945, definition: "Creating an economic model that describes the goals of an organization, and the business processes needed to achieve those goals. This involves information gathering, securing necessary approvals and authorizations, integrating with preexisting models, including the general business concept [10002] and business strategy [10015], and formally accepting the model as the basis for organization's day- to-day operations."
export const e1_4_1: Element = {
  id: "1.4.1", level: 3, parent: E1_4,
  pcf_id: 20945,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1 }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ValuePropositionAccepted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20946, name: "Assemble business model information"
// APQC PCF 8.0, element 20946, definition: "Collecting all relevant materials needed to develop the business model, so that it can adequately model its processes."
export const e1_4_1_1: Element = {
  id: "1.4.1.1", level: 4, parent: E1_4_1,
  pcf_id: 20946,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("assemble", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20947, name: "Secure appropriate approvals"
// APQC PCF 8.0, element 20947, definition: "Obtaining required permissions, licenses and authorizations that legitimize the business, help to mitigate associated risks and safeguard the operations."
export const e1_4_1_2: Element = {
  id: "1.4.1.2", level: 4, parent: E1_4_1,
  pcf_id: 20947,
  verb: { generic: hole("not derived yet"), content: proposed("secure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20948, name: "Identify integration points with existing models"
// APQC PCF 8.0, element 20948, definition: "Ensuring coherence with pre-existing models to avoid contradictions between models. Make sure that all models represent the same long-term vision."
export const e1_4_1_3: Element = {
  id: "1.4.1.3", level: 4, parent: E1_4_1,
  pcf_id: 20948,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20949, name: "Adopt the business model"
// APQC PCF 8.0, element 20949, definition: "Consenting to a particular business model and formally accepting it to serve as the set of guiding principles in operating the company."
export const e1_4_1_4: Element = {
  id: "1.4.1.4", level: 4, parent: E1_4_1,
  pcf_id: 20949,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("adopt", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to serve as the set of guiding principles in operating the company", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: hole("not derived yet"),
};
