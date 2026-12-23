import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetitorTemplate } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_1, E1_1_1_3 } from "../../../handles.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 21421, name: "Identify potential product or service alternatives"
// APQC PCF 8.0, element 21421, definition: "Examining if there are other existing products or services in the marketplace, and building the business case to make a go/no go decision based upon substitutions."
// Ours, printed from the slots below, name: "Identify each competitor of the product"
// Ours, printed from the slots below, definition: "Identify each competitor of the product, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the icp record. What it offers them is stated by the competitor record that activity 1.1.1.3 writes. What it does and does not do beside the product is stated by the competitor record. What it is likely to do next is stated by nothing, because an alternative is what the customer does in place of the product, doing nothing included, and it plans no move. It reads the validation interview, icp and competitor records. It writes the competitor record."
export const e1_1_1_3: Element = {
  id: "1.1.1.3", level: 4, parent: E1_1_1,
  pcf_id: 21421,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, { of: Product, words: "the product" }, {
    customers: { record: Icp },
    offering: { record: Competitor, writer: E1_1_1_3 },
    comparison: { record: Competitor },
    next_move: { none: "an alternative is what the customer does in place of the product, doing nothing included, and it plans no move" },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Competitor, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationInterview, place: "inside" },
    { record: Icp, place: "inside" },
    { record: Competitor, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to see whom the customers of the product could choose in its place, and why they would", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
