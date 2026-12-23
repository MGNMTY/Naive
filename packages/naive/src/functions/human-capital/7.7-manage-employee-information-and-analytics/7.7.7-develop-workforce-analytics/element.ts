import { E13_7_3, E13_8_10, E13_8_2, E13_8_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_7, E7_7_1, E7_7_7_1, E7_7_7_2, E7_7_7_3, E7_7_7_4, E7_7_8_1, E7_7_8_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2_2 } from "../../../service-delivery/handles.ts";
import { HumanCapitalAgent, WorkforceAnalysis, WorkforceAnalysisComputation, WorkforceInsightsComputation } from "../../../shared/owed.ts";
import { E1_1_3, E1_1_5, E1_2_5, E1_2_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { ActivitySummary } from "../../../../records/types/activity-summary.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";

const WorkforceQuestionAsked = owed("workforce-question-asked", "trigger", "a request with no module yet", "a person asks a question the reports cannot answer");

// APQC PCF 8.0, element 21441, name: "Develop workforce analytics"
// APQC PCF 8.0, element 21441, definition: "Understand, develop, and gather workforce data in support of stakeholder requirements."
// Ours, printed from the slots below, name: "Develop the design of an analysis of the workforce"
// Ours, printed from the slots below, definition: "Develop the design of an analysis of the workforce, so that whoever makes an analysis of the workforce knows what to make, and it does what it is for once made. What it must do is stated by workforce analysis, which activity 7.7.7.1 computes. Its parts, and how they fit, are stated by workforce analysis, which activity 7.7.7.3 computes and workforce analysis, which activity 7.7.7.4 computes. How it behaves in use is stated by workforce insights, which activity 7.7.8.2 computes. What it must stay within is stated by nothing, because no record sets the limits of an analysis of the workforce. Why this was chosen is stated by workforce analysis, which activity 7.7.7.2 computes. That it works is shown by workforce insights, which activity 7.7.8.1 computes. It is approved by nothing, because no record says who accepts the design of an analysis. It starts when a person asks a question the reports cannot answer. It reads the people, goal, activity summary and timesheet records. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7: Element = {
  id: "7.7.7", level: 3, parent: E7_7,
  pcf_id: 21441,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: WorkforceAnalysisComputation, words: "an analysis of the workforce" }, {
    does: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    made_of: proposed([{ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, { computed: WorkforceAnalysisComputation, from: E7_7_7_4 }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    limits: proposed({ none: "no record sets the limits of an analysis of the workforce" }, TEMPLATE_DRAFT),
    why: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no record says who accepts the design of an analysis" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: WorkforceQuestionAsked }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_1_3,"kind":"input"},{"to":E1_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E5_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
