// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_5, E8_5_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SolutionLifecycleDecision } from "../../metamodel/owed-decisions.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { EndOfLifeNoticeArrived, SolutionAdopted } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20793, name: "Manage service/solution lifecycle planning"
// APQC PCF 8.0, element 20793, definition: "Executing life-cycle planning for IT services and solutions. Develop new requirements and feature-function enhancements. Create and design a life cycle plan that addresses the current and future state of IT services and solutions."
export const e8_5_2: Element = {
  id: "8.5.2", level: 3, parent: E8_5,
  pcf_id: 20793,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionAdopted },
    { kind: "event", ref: EndOfLifeNoticeArrived },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20794, name: "Monitor and track emerging technology capabilities"
// APQC PCF 8.0, element 20794, definition: "Perform a systematic investigation to new and future technology capabilities for future upgrades."
export const e8_5_2_1: Element = {
  id: "8.5.2.1", level: 4, parent: E8_5_2,
  pcf_id: 20794,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.34), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20795, name: "Identify IT services/solutions"
// APQC PCF 8.0, element 20795, definition: "Identifying processes and supporting procedures that are performed by an organization to design, plan, deliver, operate, and control information technology services/solutions offered to customers."
export const e8_5_2_2: Element = {
  id: "8.5.2.2", level: 4, parent: E8_5_2,
  pcf_id: 20795,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20796, name: "Determine IT service/solution approach"
// APQC PCF 8.0, element 20796, definition: "Determining an approach to create a base for delivering IT service/solution aligned with overall business needs while maintaining a tight control on delivery and costs."
export const e8_5_2_3: Element = {
  id: "8.5.2.3", level: 4, parent: E8_5_2,
  pcf_id: 20796,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create a base for delivering IT service / solution aligned with overall business needs while maintaining a tight control on delivery and costs", DEFINITION_CUE, 0.94),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20797, name: "Define IT solution lifecycle"
// APQC PCF 8.0, element 20797, definition: "Defining solutions to satisfy business needs. IT solution lifecycle provides a means to address the full life cycle of an information technology solution and addresses the current and future state of IT services and solutions."
export const e8_5_2_4: Element = {
  id: "8.5.2.4", level: 4, parent: E8_5_2,
  pcf_id: 20797,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to satisfy business needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20798, name: "Develop IT service/solution \"sunset\" plans"
// APQC PCF 8.0, element 20798, definition: "Developing plans to retire IT service/solution resources when the service/solution is no longer feasible."
export const e8_5_2_5: Element = {
  id: "8.5.2.5", level: 4, parent: E8_5_2,
  pcf_id: 20798,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Connection, type: "stored", place: "inside" },
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: SolutionLifecycleDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
