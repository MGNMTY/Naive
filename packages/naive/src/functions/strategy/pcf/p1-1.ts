// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1, E1_1_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../metamodel/sources.ts";
import { BusinessConcept, VisionTemplate } from "../../metamodel/head-nouns.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Icp } from "../../../records/types/icp.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";
import { BUSINESS } from "../../../core/element-id.ts";

/** What 1.1 hands down to its processes: the things several of them name that have no module of their own yet, each owed once, here. */
export const fromParent = {
  StakeholderProfile: owed("stakeholder-profile", "record-type", "the Strategy view names it; no record type exists"),
  VenturePhase: owed("venture-phase", "control", "the phase is a field of the venture record, not a record type of its own"),
  StrategyAgent: owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet"),
  IntakeFinished: owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished"),
  VisionDecision: owed("vision", "decision", "a decision kind with no module yet"),
} as const;

const TheBusiness = { of: BUSINESS, words: "the business" };
const ConceptDecision = owed("business-concept", "decision", "a decision kind with no module yet");

// APQC PCF 8.0, element 17040, name: "Define the business concept and long-term vision"
// APQC PCF 8.0, element 17040, definition: "Creating a conceptual framework of the organization's business activity and strategic vision with long-term applicability. Scout the organization's internal capabilities, as well as the customer's needs and desires, to identify a fit that can be used to advance a conceptual structure of the organization's business activity. Conduct analysis in light of relevant externalities and large-scale shifts in the market landscape."
// Ours, printed from the slots below, name: "Define the business concept of the business"
// Ours, printed from the slots below, definition: "Define the business concept of the business, so that every later choice can be held against what the business is, and what it is not. Which customers it serves is stated by the icp record. The need it meets is stated by the validation problem record. How it meets the need is stated by the product record. How it earns is stated by the business model record. What it will not do is stated by the constraints record. It is settled only by the business concept decision. Its other object is the vision of the business, so that anyone who chooses for the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the vision record that process 1.1.4 writes. The date it is meant for is stated by the vision record that process 1.1.4 writes. Why this end was chosen is stated by the validation problem record. How it is seen to come closer is the goal record. It is settled, and changed, only by the vision decision."
export const e1_1: Element = {
  id: "1.1", level: 2, parent: E1,
  pcf_id: 17040,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessConcept, TheBusiness, {
    customers: { record: Icp },
    need: { record: ValidationProblem },
    means: { record: Product },
    earning: { record: BusinessModel },
    limits: { record: Constraints },
    settled_by: { decision: ConceptDecision },
  }), TEMPLATE_DRAFT),
  also: proposed([objectOf(VisionTemplate, TheBusiness, {
    end_state: { record: Vision, writer: E1_1_4 },
    horizon: { record: Vision, writer: E1_1_4 },
    grounds: { record: ValidationProblem },
    progress: { record: Goal },
    settled_by: { decision: fromParent.VisionDecision },
  })], TEMPLATE_DRAFT),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("a process group's contract is computed from its processes and never written (B1)"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify a fit that can be used to advance a conceptual structure of the organization 's business activity", DEFINITION_CUE, 0.92),
  arrows: hole("not derived yet"),
};
