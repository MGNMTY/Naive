import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetitorTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { E1_1_1, E1_1_1_1, E1_1_1_2 } from "../../../handles.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

const TheBusiness = { of: BUSINESS, words: "the business" };

// APQC PCF 8.0, element 10021, name: "Analyze and evaluate competition"
// APQC PCF 8.0, element 10021, definition: "Assessing the competitive forces in the marketplace that could potentially affect the organization. Analyze various aspects of business competition including competing firms. Aggregate competitive intelligence, create benchmarks to juxtapose processes and performance metrics, and inject crucial information about the competition into management models to synthesize insights."
// Ours, printed from the slots below, name: "Analyze each competitor of the business"
// Ours, printed from the slots below, definition: "Analyze each competitor of the business, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the icp record. What it offers them is stated by the competitor record that activity 1.1.1.1 writes. What it does and does not do beside the product is stated by the competitor record that activity 1.1.1.2 writes. What it is likely to do next is stated by the competitor record. It reads the competitor, product and industry anatomy records. It writes the competitor and industry anatomy records."
export const e1_1_1_2: Element = {
  id: "1.1.1.2", level: 4, parent: E1_1_1,
  pcf_id: 10021,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, TheBusiness, {
    customers: { record: Icp },
    offering: { record: Competitor, writer: E1_1_1_1 },
    comparison: { record: Competitor, writer: E1_1_1_2 },
    next_move: { record: Competitor },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Competitor, type: "stored", place: "inside" },
    { record: IndustryAnatomy, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to synthesize insights", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: hole("not derived yet"),
};
