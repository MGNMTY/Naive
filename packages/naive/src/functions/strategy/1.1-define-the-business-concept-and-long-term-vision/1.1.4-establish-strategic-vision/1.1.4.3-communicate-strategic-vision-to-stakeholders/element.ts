import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { VisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { fromParent } from "../../from-parent.ts";
import { E1_1_4, E1_1_4_1 } from "../../../handles.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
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

// APQC PCF 8.0, element 10036, name: "Communicate strategic vision to stakeholders"
// APQC PCF 8.0, element 10036, definition: "Developing and executing communication strategies to convey an alignment plan of all organizational stakeholders, which helps the organization realize its vision. Create custom communication strategies and delivery channels with the objective of orienting stakeholders according to the configuration maps created in the process Align stakeholders around a strategic vision [10035]. Have senior strategy personnel closely collaborate with the communications/marketing team."
// Ours, printed from the slots below, name: "Communicate the vision of the business"
// Ours, printed from the slots below, definition: "Communicate the vision of the business, so that anyone who chooses for the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the vision record that activity 1.1.4.1 writes. The date it is meant for is stated by the vision record that activity 1.1.4.1 writes. Why this end was chosen is stated by the validation problem record. How it is seen to come closer is the goal record. It is settled, and changed, only by the vision decision. It reads the vision and request records. It writes the request record."
export const e1_1_4_3: Element = {
  id: "1.1.4.3", level: 4, parent: E1_1_4,
  pcf_id: 10036,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(TheVision, TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: Vision, place: "inside" }, { record: Request, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to convey an alignment plan of all organizational stakeholders , which helps the organization", DEFINITION_CUE, 0.87),
  arrows: hole("not derived yet"),
};
