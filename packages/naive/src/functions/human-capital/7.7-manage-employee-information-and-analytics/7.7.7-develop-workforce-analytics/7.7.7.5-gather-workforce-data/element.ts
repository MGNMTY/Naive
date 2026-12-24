import { E7_7_7, E7_7_7_2, E7_7_7_5, E7_7_8_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, WorkforceAnalysis, WorkforceAnalysisComputation, WorkforceInsightsComputation } from "../../../../shared/owed.ts";
import { ActivitySummary } from "../../../../../records/types/activity-summary.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 21446, name: "Gather workforce data"
// APQC PCF 8.0, element 21446, definition: "Collect and procure, as needed, workforce data from internal and external data sources in support of workforce analytics."
// Ours, printed from the slots below, name: "Gather the information about the workforce for one study"
// Ours, printed from the slots below, definition: "Gather the information about the workforce for one study, so that anyone who may see it can rely on what is on record about the workforce for one study. What it says is stated by workforce analysis, which activity 7.7.7.5 computes. Where it comes from is stated by the people record and the timesheet record. What it is used for is stated by workforce analysis, which activity 7.7.7.2 computes. That it is right is shown by workforce insights, which activity 7.7.8.1 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long the data for a study is kept. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis, people, activity summary and timesheet records. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_5: Element = {
  id: "7.7.7.5", level: 4, parent: E7_7_7,
  pcf_id: 21446,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: WorkforceAnalysisComputation, words: "the workforce for one study" }, {
    holds: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_5 }, TEMPLATE_DRAFT),
    source: proposed([{ record: People }, { record: Timesheet }], TEMPLATE_DRAFT),
    used_for: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    correct: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the data for a study is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
