import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetitorTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { E1_1_1, E1_1_1_1, E1_1_1_2 } from "../../../handles.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

const TheBusiness = { of: BUSINESS, words: "the business" };

// APQC PCF 8.0, element 19945, name: "Identify competitors"
// APQC PCF 8.0, element 19945, definition: "Identifying your competitors, their service and/or product. Evaluating competitors’ strategies to determine their strengths and weaknesses relative to those of your own product or service."
// Ours, printed from the slots below, name: "Identify each competitor of the business"
// Ours, printed from the slots below, definition: "Identify each competitor of the business, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the icp record. What it offers them is stated by the competitor record that activity 1.1.1.1 writes. What it does and does not do beside the product is stated by the competitor record that activity 1.1.1.2 writes. What it is likely to do next is stated by the competitor record. It reads the validation problem and icp records. It writes the competitor and research synthesis records."
export const e1_1_1_1: Element = {
  id: "1.1.1.1", level: 4, parent: E1_1_1,
  pcf_id: 19945,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, TheBusiness, {
    customers: { record: Icp },
    offering: { record: Competitor, writer: E1_1_1_1 },
    comparison: { record: Competitor, writer: E1_1_1_2 },
    next_move: { record: Competitor },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Competitor, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: Icp, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine their strengths and weaknesses relative to those of your own product or service", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
