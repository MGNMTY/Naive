// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_2, E13_2_2, E13_7_3 } from "./handles.ts";
import { E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_6 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DesignTemplate, ProgramTemplate, RelationshipTemplate, ReportTemplate, StakeholderTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PortfolioGovernanceDecision = owed("portfolio-governance", "decision", "a decision kind with no module yet", "portfolio governance");
const ProgramPerformanceReportDocument = owed("program-performance-report", "document-kind", "a document kind with no module yet", "program performance report");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProgramReviewDue = owed("program-review-due", "trigger", "a schedule with no module yet", "the program review falls due");
const ProjectsShareGoal = owed("projects-share-goal", "trigger", "an event with no module yet", "two or more projects share a goal");

// APQC PCF 8.0, element 16405, name: "Manage programs"
// APQC PCF 8.0, element 16405, definition: "Establishing, implementing, and managing business programs. Successfully handle related projects that together constitute a program. Establish the program structure and approach. Coordinate with stakeholders and partners. Execute the program. Assess and report the performance of the program. Coordinate and prioritize resources across projects. Manage links between the projects and the overall costs and risks of the program."
// Ours, printed from the slots below, name: "Manage the program for a goal that takes several projects"
// Ours, printed from the slots below, definition: "Manage the program for a goal that takes several projects, so that the separate work on a goal that takes several projects adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the project record. Who takes part is stated by the project stakeholder register record and the people record. The rules it runs by are stated by the portfolio governance decision. The money it may use is stated by the project record and the budget record. Whether the benefit comes is seen from the program performance report record. It is changed or ended only by the portfolio governance decision. It starts when two or more projects share a goal or the program review falls due. It reads the project, goal, people, relationship and budget records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project and project stakeholder register records. It compiles program performance report."
export const e13_2_2: Element = {
  id: "13.2.2", level: 3, parent: E13_2,
  pcf_id: 16405,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Project, words: "a goal that takes several projects" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    members: proposed([{ record: ProjectStakeholderRegister }, { record: People }], TEMPLATE_DRAFT),
    rules: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ record: ProgramPerformanceReportDocument }, TEMPLATE_DRAFT),
    ends: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: ProgramPerformanceReportDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProjectsShareGoal },
    { kind: "schedule", ref: ProgramReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_4_5,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E1_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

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

// APQC PCF 8.0, element 16407, name: "Manage program stakeholders and partners"
// APQC PCF 8.0, element 16407, definition: "Managing relationships with stakeholders and partners of the business programs."
// Ours, printed from the slots below, name: "Manage each stakeholder of a program"
// Ours, printed from the slots below, definition: "Manage each stakeholder of a program, so that those who can affect a program, or are affected by it, are known and answered in time. The person or organization is stated by the project stakeholder register record. The role it holds is stated by the project stakeholder register record. What it stands to gain or lose is stated by the project stakeholder register record. How much it can do is stated by the project stakeholder register record. How far it agrees today is the project stakeholder register record. What the business owes it is stated by the project stakeholder register record. Its other object is the relationship with each partner in a program, so that each partner in a program and the business both keep getting what they stay for. The other side is stated by the relationship record and the partner record. What the business gets from it is stated by the partner record. What the business owes them is stated by the partner record. Who speaks to them, and how often, is stated by the project stakeholder register record. What has passed between them is stated by the relationship record. How it stands now is seen from the project stakeholder register record. It starts when the project record is written. It reads the project, people and relationship records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project stakeholder register record."
export const e13_2_2_2: Element = {
  id: "13.2.2.2", level: 4, parent: E13_2_2,
  pcf_id: 16407,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StakeholderTemplate, { of: ProjectStakeholderRegister, words: "a program" }, {
    party: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    role_held: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    interest: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    influence: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    position: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    owed: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(RelationshipTemplate, { of: Relationship, words: "each partner in a program" }, {
      party: proposed([{ record: Relationship }, { record: Partner }], TEMPLATE_DRAFT),
      gives: proposed({ record: Partner }, TEMPLATE_DRAFT),
      owed: proposed({ record: Partner }, TEMPLATE_DRAFT),
      contact: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
      health: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStakeholderRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16408, name: "Manage program execution"
// APQC PCF 8.0, element 16408, definition: "Administering and implementing business programs. Implement and execute programs with the intention of improving an organization's performance. Execute all the individual projects of the program to ensure the desired success."
// Ours, printed from the slots below, name: "Run the program for a goal whose projects are under way"
// Ours, printed from the slots below, definition: "Run the program for a goal whose projects are under way, so that the separate work on a goal whose projects are under way adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the project record. Who takes part is stated by the project stakeholder register record. The rules it runs by are stated by the portfolio governance decision. The money it may use is stated by the project record and the budget record. Whether the benefit comes is seen from the project record and the program performance report record. It is changed or ended only by the portfolio governance decision. It starts when two or more projects share a goal or the program review falls due. It reads the project and budget records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_2_3: Element = {
  id: "13.2.2.3", level: 4, parent: E13_2_2,
  pcf_id: 16408,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Project, words: "a goal whose projects are under way" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    members: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    rules: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed([{ record: Project }, { record: ProgramPerformanceReportDocument }], TEMPLATE_DRAFT),
    ends: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the desired success", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16409, name: "Review and report program performance"
// APQC PCF 8.0, element 16409, definition: "Evaluating and documenting the performance of business programs. Evaluate the performance of the programs. Create reports on the basis of the analysis. Use performance indicators and metrics such as desired/achieved goals, completion dates, issues and defects, and cost effectiveness."
// Ours, printed from the slots below, name: "Write the report on the progress of a program"
// Ours, printed from the slots below, definition: "Write the report on the progress of a program, so that its readers know how the progress of a program stands, and can trust the figures without asking again. Who reads it is stated by the project stakeholder register record. What they decide with it is stated by the portfolio governance decision. The period it covers is stated by the program performance report record. What it says is stated by the program performance report record. Its figures come from the project record, the goal record and the budget record. When it is due is stated by nothing, because the design says the program review falls due, but no record holds its date. Who stands behind it is stated by the project record. It starts when the project record is written. It reads the project, goal and budget records. It is held to the portfolio governance record. The capabilities agent performs it. It compiles program performance report."
export const e13_2_2_4: Element = {
  id: "13.2.2.4", level: 4, parent: E13_2_2,
  pcf_id: 16409,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ProgramPerformanceReportDocument, words: "the progress of a program" }, {
    readers: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    decides: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: ProgramPerformanceReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ProgramPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Project }, { record: Goal }, { record: Budget }], TEMPLATE_DRAFT),
    due: proposed({ none: "the design says the program review falls due, but no record holds its date" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProgramPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
