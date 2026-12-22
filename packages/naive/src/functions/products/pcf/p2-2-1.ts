// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E2, E2_1_1, E2_2, E2_2_1, E2_2_2, E2_2_3, E2_3_1 } from "./handles.ts";
import { E13_4_1 } from "../../capabilities/pcf/handles.ts";
import { E8_2_1, E8_5_1, E8_6_4 } from "../../it/pcf/handles.ts";
import { E3_2_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TechnologyAssessment } from "../../metamodel/owed-records.ts";
import { ProductsAgent } from "../../metamodel/owed-roles.ts";
import { BetNeedsTechnology, TechnologyNamedByFounder, TechnologyShiftNamed } from "../../metamodel/owed-triggers.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { CompetitorSignals } from "../../../records/types/competitor-signals.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";

// APQC PCF 8.0, element 10065, name: "Perform discovery research"
// APQC PCF 8.0, element 10065, definition: "Coordinating R&D activity to identify new technologies to integrate into the revamped portfolio of products/services. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct early-stage R&D activity to close gaps between existing solution offerings and changing market expectations. Triangulate appropriate technologies that can support the development of a revised product/service portfolio."
export const e2_2_1: Element = {
  id: "2.2.1", level: 3, parent: E2_2,
  pcf_id: 10065,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.43), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: TechnologyAssessment, type: "stored", place: "inside" },
    { record: ProductCapability, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CompetitorSignals, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Constraints, source: E2 },
    { ref: Budget, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyShiftNamed },
    { kind: "event", ref: BetNeedsTechnology },
    { kind: "event", ref: TechnologyNamedByFounder },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to close gaps between existing solution offerings and changing market expectations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E2_2_2,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E8_2_1,"kind":"input"},{"to":E8_6_4,"kind":"input"},{"to":E1_2_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10070, name: "Identify new technologies"
// APQC PCF 8.0, element 10070, definition: "Determining new technologies to revise the portfolio of solution offerings. Identify recently developed technological advances that can be leveraged in the development or advancement of the organization's product/service portfolio. Enlist senior management in conjunction with personnel responsible for the design, processing, and delivery of products/services. Have the organization's research division(s) carry out the process."
export const e2_2_1_1: Element = {
  id: "2.2.1.1", level: 4, parent: E2_2_1,
  pcf_id: 10070,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TechnologyAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CompetitorSignals, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to revise the portfolio of solution offerings", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10071, name: "Develop new technologies"
// APQC PCF 8.0, element 10071, definition: "Developing new technologies from scratch to integrate into a revised portfolio of solutions. Develop new technological processes, models, and/or implements in- house, with the objective of improving existing solutions or creating new ones. Consider market realities, as well as the portfolio of products/services. Assess the results in conjunction with senior executives and personnel responsible for the design, processing, and delivery of these solutions. Engage the R&D function, and consider external sources such as offshore providers, specialized research agencies, and crowdsourcing communities."
export const e2_2_1_2: Element = {
  id: "2.2.1.2", level: 4, parent: E2_2_1,
  pcf_id: 10071,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TechnologyAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Bet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Constraints, source: E2_2_1 },
    { ref: Budget, source: E2_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10072, name: "Assess feasibility of integrating new leading technologies into product/service concepts"
// APQC PCF 8.0, element 10072, definition: "Appraising the feasibility of integrating new technologies, whether developed as a custom solution or adopted from an external source, into revised portfolio of solution offerings. Examine recently developed technological advances for suitability to incorporate them into the concept of revised and/or new solution offerings. Enlist senior management, in consultation with in-house personnel responsible for the design, processing, and delivery of these solutions, as well as key supply-chain stakeholders."
export const e2_2_1_3: Element = {
  id: "2.2.1.3", level: 4, parent: E2_2_1,
  pcf_id: 10072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: TechnologyAssessment, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Constraints, source: E2_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to incorporate them into the concept of revised and/or new solution offerings", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: hole("not derived yet"),
};
