import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetenceTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_3, E1_1_3_6 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 10034, name: "Identify core competencies"
// APQC PCF 8.0, element 10034, definition: "Determining a strategically significant aggregate of competence and capacities that differentiates the organization in the market. Identify distinguishing attributes including unique skills and resources and its brand and services in the marketplace. Have senior executives and management personnel assess competencies in order to further develop these capabilities into distinct commercial value propositions."
// Ours, printed from the slots below, name: "Identify each competence of the business"
// Ours, printed from the slots below, definition: "Identify each competence of the business, so that the business knows what the business can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record and the team plan record. The result it reaches is stated by the value proposition record. It has been shown by the swot record that activity 1.1.3.6 writes. What keeps others from copying it is stated by the value proposition record. It rests on the people record and the connection record. It is kept up by the training plan record. It reads the product, team plan, connection, money summary, budget, goal, constraints and swot records. It writes the swot record."
export const e1_1_3_6: Element = {
  id: "1.1.3.6", level: 4, parent: E1_1_3,
  pcf_id: 10034,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: BUSINESS, words: "the business" }, {
    // Which person holds each skill and at which level; which role, agent or person, does each piece of work.
    holder: [{ record: Skill }, { record: TeamPlan }],
    // Why the customers choose this business, and which customers.
    result: { record: ValueProposition },
    // Each strength names the records that show it, and the exit check refuses one that names none.
    proof: { record: Swot, writer: E1_1_3_6 },
    // The advantage that cannot easily be copied or bought.
    hard_to_copy: { record: ValueProposition },
    // What the people can do, and the outside systems they work with.
    rests_on: [{ record: People }, { record: Connection }],
    upkeep: { record: TrainingPlan },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Swot, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("further develop these capabilities into distinct commercial value propositions", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};
