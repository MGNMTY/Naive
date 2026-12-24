import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { MetNeedMeasure, NeedKind } from "../../../../shared/owed.ts";
import { E1_1_2, E1_1_2_2 } from "../../../handles.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

const TheCustomer = { of: Icp, words: "the customer" };
/** The parts of a customer's need that every element here finds in one place. What shows that the need is real differs, so each element says it. */
const NeedParts = {
  who: { record: Icp },
  lack: { record: ValidationProblem, writer: E1_1_2_2 },
  kind: { record: NeedKind },
  weight: { record: ValidationProblem },
  met_today: [{ record: ValidationProblem }, { record: ValidationInterview }],
  met_when: { record: MetNeedMeasure },
};

// APQC PCF 8.0, element 19946, name: "Capture customer needs and wants"
// APQC PCF 8.0, element 19946, definition: "Identifying and collecting customers' wants and needs of a product and/or services from a marketing perspective. Identify which consumer needs are important and whether needs are being met by current products/services."
// Ours, printed from the slots below, name: "Capture each need of the customer"
// Ours, printed from the slots below, definition: "Capture each need of the customer, so that the business can tell which needs of the customer are worth meeting, and when one has been met. Who has it is stated by the icp record. What is lacking is stated by the validation problem record that activity 1.1.2.2 writes. Whether it is needed or wanted is stated by the need kind record. How often it is felt, and what it costs, is stated by the validation problem record. How it is met today is stated by the validation problem record and the validation interview record. That it is real is shown by the validation interview record. What would count as met is stated by the met need measure record. It reads the validation problem, validation interview and validation feedback records. It writes the validation problem and validation interview records."
export const e1_1_2_2: Element = {
  id: "1.1.2.2", level: 4, parent: E1_1_2,
  pcf_id: 19946,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("capture", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, TheCustomer, { ...NeedParts, evidence: { record: ValidationInterview } }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ValidationProblem, type: "stored", place: "inside" },
    { record: ValidationInterview, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to tell which needs of the customer are worth meeting, and when one has been met", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
