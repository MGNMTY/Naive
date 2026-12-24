import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TechnologyTemplate } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_1, E1_1_1_8 } from "../../../handles.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

const TheBusiness = { of: BUSINESS, words: "the business" };

// APQC PCF 8.0, element 10024, name: "Assess new technologies"
// APQC PCF 8.0, element 10024, definition: "Assessing developments in technologies presently being used by the business, new technologies that have a potential for the business, and any disruptive innovations. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct a survey of advancement in technologies that are already deployed with inputs from the personnel closely working with them, tracking utility and feasibility for deployment. Arrange for mid- to senior-level management personnel who explore contingent uses to assess new and disruptive technologies. Follow up with desk research, involving physical scoping and viability assessment."
// Ours, printed from the slots below, name: "Assess each technology open to the business"
// Ours, printed from the slots below, definition: "Assess each technology open to the business, so that the business keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the validation problem record. How the product meets that need today is stated by the product record. How fast it changes is stated by the industry anatomy record that activity 1.1.1.8 writes. What could replace it is stated by the industry anatomy record that activity 1.1.1.8 writes. It reads the competitor and industry anatomy records. It writes the industry anatomy record."
export const e1_1_1_8: Element = {
  id: "1.1.1.8", level: 4, parent: E1_1_1,
  pcf_id: 10024,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(TechnologyTemplate, TheBusiness, {
    need: { record: ValidationProblem },
    today: { record: Product },
    pace: { record: IndustryAnatomy, writer: E1_1_1_8 },
    replacement: { record: IndustryAnatomy, writer: E1_1_1_8 },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IndustryAnatomy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
