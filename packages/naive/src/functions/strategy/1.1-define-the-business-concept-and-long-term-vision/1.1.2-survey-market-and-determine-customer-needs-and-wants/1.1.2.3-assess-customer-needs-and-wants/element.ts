import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { MetNeedMeasure, NeedKind, ProductMarketFitBy } from "../../../../shared/owed.ts";
import { E1_1_2, E1_1_2_2, E1_1_2_3 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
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
const ProductMarketFit = owed("product-market-fit", "record-type", "a derived record type with no module yet; validation-product-market-fit is a master record, kept as written");

// APQC PCF 8.0, element 19947, name: "Assess customer needs and wants"
// APQC PCF 8.0, element 19947, definition: "Creating customer profiles to get a picture of customers and their needs. Identify particular groups of people/organizations that benefit from your product/services and then selling to them."
// Ours, printed from the slots below, name: "Assess each need of the customer"
// Ours, printed from the slots below, definition: "Assess each need of the customer, so that the business can tell which needs of the customer are worth meeting, and when one has been met. Who has it is stated by the icp record. What is lacking is stated by the validation problem record that activity 1.1.2.2 writes. Whether it is needed or wanted is stated by the need kind record. How often it is felt, and what it costs, is stated by the validation problem record. How it is met today is stated by the validation problem record and the validation interview record. That it is real is shown by the validation interview record and the research synthesis record that activity 1.1.2.3 writes. What would count as met is stated by the met need measure record. It reads the validation problem, pre registration, validation interview and validation feedback records. It writes the research synthesis record. It computes product market fit."
export const e1_1_2_3: Element = {
  id: "1.1.2.3", level: 4, parent: E1_1_2,
  pcf_id: 19947,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, TheCustomer, {
    ...NeedParts,
    evidence: [{ record: ValidationInterview }, { record: ResearchSynthesis, writer: E1_1_2_3 }],
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: ProductMarketFit, type: "computed", place: "inside", by: ProductMarketFitBy },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: PreRegistration, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get a picture of customers and their needs", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};
