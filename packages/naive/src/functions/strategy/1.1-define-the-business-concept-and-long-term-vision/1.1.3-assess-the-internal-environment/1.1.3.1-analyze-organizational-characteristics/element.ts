import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_3, E1_1_3_1, E1_1_3_6 } from "../../../handles.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

const TheOrganization = { of: BUSINESS, words: "the organization of the business" };

// APQC PCF 8.0, element 10030, name: "Analyze organizational characteristics"
// APQC PCF 8.0, element 10030, definition: "Identifying and examining key attributes that differentiate the organization in the market and those that underscore the core of its operations. Consider how the organization functions. Reflect over tangible and intangible aspects in order to spot critical correlations and the interplay between these attributes. Have senior executives conduct the analysis, with input from management and operational personnel."
// Ours, printed from the slots below, name: "Analyze the business environment in the organization of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the organization of the business, so that the business sees what in the organization of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the team plan record and the org unit record. Which way each condition moves is stated by the team plan record. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the people record. What the business does about it is stated by the constraints record that activity 1.1.3.1 writes. When it is read again is stated by the freshness profiles record. It reads the team plan, goal and constraints records. It writes the constraints record."
export const e1_1_3_1: Element = {
  id: "1.1.3.1", level: 4, parent: E1_1_3,
  pcf_id: 10030,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheOrganization, {
    // Which roles are filled or open and what each may decide; which units there are, who heads each and who holds each seat.
    conditions: [{ record: TeamPlan }, { record: OrgUnit }],
    // Which roles are open or planned, and the phase each is needed by.
    direction: { record: TeamPlan },
    effect: { record: Swot, writer: E1_1_3_6 },
    // Who is in the business, in which role and for how many hours a week.
    evidence: { record: People },
    answer: { record: Constraints, writer: E1_1_3_1 },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("the business sees what in the organization of the business can help or hinder its objectives, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
