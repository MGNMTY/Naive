import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_2 } from "../../../handles.ts";
import { ContinueChangeOrStopDecision, PreRegistrationBeforeResultsControl, ProductsAgent, RecordMarketTestRequest, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../../../records/types/validation-plan.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10094, name: "Conduct customer tests and interviews"
// APQC PCF 8.0, element 10094, definition: "Conducting both qualitative and quantitative studies to determine the fit between the newly developed products/services and the customers. Conduct external tests of the new product/service, and then refine them to maximize the customer uptake. Gather feedback from prospective customers and targeted populations by conducting surveys, focus groups, interviews, and detailed studies. Enlist professional services such as public relations or market research organizations."
// Ours, printed from the slots below, name: "Gather the feedback on a new product that customers try out"
// Ours, printed from the slots below, definition: "Gather the feedback on a new product that customers try out, so that what people think of a new product that customers try out changes what the business does next. Who gave it is stated by the validation feedback record and the validation interview record. What it is about is stated by the product capability record. What they said is stated by the validation feedback record and the validation interview record. What it adds up to is stated by the product market fit record. What was done with it is stated by the continue, change or stop decision. It starts when a capability has a working prototype. It reads the product capability, stakeholder profile, validation problem, validation plan and relationship records. It is held to the pre-registration rule record. The products agent performs it. It raises a request to record market test."
export const e2_3_2_2: Element = {
  id: "2.3.2.2", level: 4, parent: E2_3_2,
  pcf_id: 10094,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.57), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ProductCapability, words: "a new product that customers try out" }, {
    from: proposed([{ record: ValidationFeedback }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    about: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    says: proposed([{ record: ValidationFeedback }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    means: proposed({ record: ProductMarketFit }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RecordMarketTestRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PreRegistrationBeforeResultsControl, source: E2_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine the fit between the newly developed products / services and the customers", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
