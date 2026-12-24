import { E13_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PortfolioGovernanceDecision, ProgramPerformanceReportDocument } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 16406, name: "Establish program structure and approach"
// APQC PCF 8.0, element 16406, definition: "Constructing and instituting the framework and approach to manage business programs. Monitor key factors such as governance, alignment with the overall business vision, assurance, and management."
// Ours, printed from the slots below, name: "Set up the design of a new program"
// Ours, printed from the slots below, definition: "Set up the design of a new program, so that whoever makes a new program knows what to make, and it does what it is for once made. What it must do is stated by the goal record. Its parts, and how they fit, are stated by the project record. How it behaves in use is stated by the project record. What it must stay within is stated by the portfolio governance decision and the project record. Why this was chosen is stated by the project record. That it works is shown by the program performance report record. It is approved only by the decision rights record. It starts when two or more projects share a goal or the program review falls due. It reads the project and goal records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_2_1: Element = {
  id: "13.2.2.1", level: 4, parent: E13_2_2,
  pcf_id: 16406,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: Project, words: "a new program" }, {
    does: proposed({ record: Goal }, TEMPLATE_DRAFT),
    made_of: proposed({ record: Project }, TEMPLATE_DRAFT),
    behaves: proposed({ record: Project }, TEMPLATE_DRAFT),
    limits: proposed([{ decision: PortfolioGovernanceDecision }, { record: Project }], TEMPLATE_DRAFT),
    why: proposed({ record: Project }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ProgramPerformanceReportDocument }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage business programs", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
