import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { VisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { fromParent } from "../../from-parent.ts";
import { E1_1_4, E1_1_4_1 } from "../../../handles.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";

const TheBusiness = { of: BUSINESS, words: "the business" };
/** The one vision three of these elements act on: establish it, define it, communicate it. */
const TheVision = objectOf(VisionTemplate, TheBusiness, {
  end_state: { record: Vision, writer: E1_1_4_1 },
  horizon: { record: Vision, writer: E1_1_4_1 },
  grounds: { record: ValidationProblem },
  progress: { record: Goal },
  settled_by: { decision: fromParent.VisionDecision },
});

// APQC PCF 8.0, element 19949, name: "Define the strategic vision"
// APQC PCF 8.0, element 19949, definition: "Developing goals to define an organization’s vision. Define and document ideas, direction, and activities which enable the organization to reach these goals."
// Ours, printed from the slots below, name: "Define the vision of the business"
// Ours, printed from the slots below, definition: "Define the vision of the business, so that anyone who chooses for the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the vision record that activity 1.1.4.1 writes. The date it is meant for is stated by the vision record that activity 1.1.4.1 writes. Why this end was chosen is stated by the validation problem record. How it is seen to come closer is the goal record. It is settled, and changed, only by the vision decision. It reads the validation problem, constraints, goal and vision records. It writes the vision record."
export const e1_1_4_1: Element = {
  id: "1.1.4.1", level: 4, parent: E1_1_4,
  pcf_id: 19949,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(TheVision, TEMPLATE_DRAFT),
  outputs: proposed([{ record: Vision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Vision, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reach these goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};
