import { E7_7_7, E7_7_7_3, E7_7_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, WorkforceAnalysis, WorkforceAnalysisComputation } from "../../../../shared/owed.ts";

// APQC PCF 8.0, element 21445, name: "Identify workforce data sources"
// APQC PCF 8.0, element 21445, definition: "Identify appropriate data sources for workforce analytics data while considering organizational standards for data sources."
// Ours, printed from the slots below, name: "Find the resources for a study of the workforce"
// Ours, printed from the slots below, definition: "Find the resources for a study of the workforce, so that the work of a study of the workforce is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by workforce analysis, which activity 7.7.7.3 computes. What is there is stated by workforce analysis, which activity 7.7.7.4 computes. When it is needed is stated by nothing, because no record says when the data for a study is needed. Where it comes from is stated by workforce analysis, which activity 7.7.7.4 computes. What it costs is stated by nothing, because no record says what the data for a study costs. What happens when there is not enough is stated by nothing, because no record says what happens when the data for a study is missing. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis record. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_4: Element = {
  id: "7.7.7.4", level: 4, parent: E7_7_7,
  pcf_id: 21445,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: WorkforceAnalysisComputation, words: "a study of the workforce" }, {
    what: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
    have: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_4 }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when the data for a study is needed" }, TEMPLATE_DRAFT),
    from: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_4 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the data for a study costs" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when the data for a study is missing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WorkforceAnalysis, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
