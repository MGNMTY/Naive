import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_1, E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_1_3_1, E7_3_4, E7_5_3, E7_6_1, E7_7, E7_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ReportTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { HrObjectiveRealization, HrObjectiveRealizationComputation, HrReportDocument, HumanCapitalAgent, PeriodEnded } from "../../../shared/owed.ts";
import { E1_1_3 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const HrReportRequested = owed("hr-report-requested", "trigger", "a request with no module yet", "someone asks for a report on the workforce");

// APQC PCF 8.0, element 10522, name: "Manage reporting processes"
// APQC PCF 8.0, element 10522, definition: "Providing information and reports regarding employees to management."
// Ours, printed from the slots below, name: "Compile the report on the workforce"
// Ours, printed from the slots below, definition: "Compile the report on the workforce, so that its readers know how the workforce stands, and can trust the figures without asking again. Who reads it is stated by the hr-report record. What they decide with it is stated by nothing, because no record says what its readers decide with it. The period it covers is stated by the hr-report record. What it says is stated by the hr-report record. Its figures come from the people record, the team plan record and hr objective realization, which activity 7.1.3.1 computes. When it is due is stated by the obligation record. Who stands behind it is stated by nothing, because no record says who stands behind the report on the workforce. It starts when a period ends or someone asks for a report on the workforce. It reads the people, team plan, hr objective realization and obligation records. It is held to the publication policy record. The human capital agent performs it. It compiles hr-report."
export const e7_7_1: Element = {
  id: "7.7.1", level: 3, parent: E7_7,
  pcf_id: 10522,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("compile", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: HrReportDocument, words: "the workforce" }, {
    readers: proposed({ record: HrReportDocument }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what its readers decide with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: HrReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: HrReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: People }, { record: TeamPlan }, { computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ none: "no record says who stands behind the report on the workforce" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrReportDocument, type: "compiled", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: HrObjectiveRealization, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "request", ref: HrReportRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E7_6_1,"kind":"input"},{"to":E7_5_3,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E1_1_3,"kind":"input"},{"to":E7_3_4,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
