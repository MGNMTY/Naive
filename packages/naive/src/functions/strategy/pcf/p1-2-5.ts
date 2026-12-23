// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_5, E1_2_5_8 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, DesignTemplate, EventTemplate, OrganizationStructure, ProcessTemplate, RoleTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { ValidationTeam } from "../../../records/types/validation-team.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OrganizationalDesignDecision = owed("organizational-design", "decision", "a decision kind with no module yet", "organizational design");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const TeamPlanRequest = owed("team-plan", "request", "a request kind with no module yet", "team plan");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LongTermStrategyChanged = owed("long-term-strategy-changed", "trigger", "an event with no module yet", "the long-term strategy changes");
const TeamPlanShortOfGoals = owed("team-plan-short-of-goals", "trigger", "an event with no module yet", "the team plan no longer covers the goals");

// APQC PCF 8.0, element 10041, name: "Create organizational design"
// APQC PCF 8.0, element 10041, definition: "Formulating a design for the organization's resources that allows it to meet its objectives. Develop a new framework for molding the organization's various processes into a coherent and seamless whole."
// Ours, printed from the slots below, name: "Design the organization structure for the whole business"
// Ours, printed from the slots below, definition: "Design the organization structure for the whole business, so that everyone in the whole business knows whom they work with, who decides and where to turn. The groups are stated by the organizational design decision and the org unit record. Who answers to whom is stated by the org unit record. The roles in each group are stated by the team plan record. How the groups work together is stated by the organizational design decision. It is settled, and changed, only by the delegation record and the decision rights record. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, validation team, goal and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision. It raises a team plan request."
export const e1_2_5: Element = {
  id: "1.2.5", level: 3, parent: E1_2,
  pcf_id: 10041,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: OrgUnit, words: "the whole business" }, {
    units: proposed([{ decision: OrganizationalDesignDecision }, { record: OrgUnit }], TEMPLATE_DRAFT),
    lines: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    roles: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    together: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OrganizationalDesignDecision, type: "stored", place: "inside" },
    { record: TeamPlanRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: ValidationTeam, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LongTermStrategyChanged },
    { kind: "event", ref: TeamPlanShortOfGoals },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet its objectives", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10049, name: "Evaluate breadth and depth of organizational structure"
// APQC PCF 8.0, element 10049, definition: "Evaluating the structural makeup of the organization, including pertinent features of and associated synergies among constituent elements. Examine the organization's architectural framework, paying close attention to the individual elements, the relations among them, and the conjoint and co-acting forces therein. Analyze functions and processes, as well as work-related positions. Scrutinize various relevant characteristics associated with each of them, depending upon the scale, scope, and type of organization."
// Ours, printed from the slots below, name: "Carry out the assessment of the number of groups and levels in the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of the number of groups and levels in the business, so that whether the number of groups and levels in the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the org unit record and the team plan record. It is held against the long term strategy record. The evidence is stated by the team plan record. What was found is stated by the organizational design decision. Who judges is stated by the role record. What is done about it is stated by a team plan request that activity 1.2.5.8 raises. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_1: Element = {
  id: "1.2.5.1", level: 4, parent: E1_2_5,
  pcf_id: 10049,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: OrgUnit, words: "the number of groups and levels in the business" }, {
    of: proposed([{ record: OrgUnit }, { record: TeamPlan }], TEMPLATE_DRAFT),
    against: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    found: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ request: TeamPlanRequest, raised_by: E1_2_5_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10050, name: "Perform job-specific roles mapping and value-added analyses"
// APQC PCF 8.0, element 10050, definition: "Appraising job-specific roles within the organizational chart and their hierarchical architecture. Analyze a map of work-related roles within the organizational structure. Examine the value added by the positions associated with jobs to be performed and how they stack up within the organization's operations."
// Ours, printed from the slots below, name: "Carry out the assessment of what each role does and the value it adds"
// Ours, printed from the slots below, definition: "Carry out the assessment of what each role does and the value it adds, so that whether what each role does and the value it adds is good enough is known from evidence, and something is done about it. What is looked at is stated by the team plan record. It is held against the goal record. The evidence is stated by the team plan record and the validation team record. What was found is stated by the organizational design decision. Who judges is stated by the role record. What is done about it is stated by a team plan request that activity 1.2.5.8 raises. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, validation team and goal records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_2: Element = {
  id: "1.2.5.2", level: 4, parent: E1_2_5,
  pcf_id: 10050,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TeamPlan, words: "what each role does and the value it adds" }, {
    of: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: TeamPlan }, { record: ValidationTeam }], TEMPLATE_DRAFT),
    found: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ request: TeamPlanRequest, raised_by: E1_2_5_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: ValidationTeam, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10051, name: "Develop role activity diagrams to assess hand-off activity"
// APQC PCF 8.0, element 10051, definition: "Examining the constituent exercises and undertakings within a work-related position for the purpose of effective delegation. Deconstruct job-specific roles into activities and visualize the relations among them, with the objective of assigning responsibilities to the appropriate personnel."
// Ours, printed from the slots below, name: "Draw the process for handing work from one role to the next"
// Ours, printed from the slots below, definition: "Draw the process for handing work from one role to the next, so that handing work from one role to the next comes out the same way each time, whoever does the work. What starts it is stated by nothing, because no record says what makes one role hand its work to the next. What it takes in is stated by the team plan record. The steps are stated by the organizational design decision. The rules it is held to are stated by the delegation record. What comes out is stated by the organizational design decision. Whether it goes right is seen from nothing, because nothing measures how well work passes from role to role. Who answers for it is stated by the team plan record. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan record. It is held to the delegation record. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_3: Element = {
  id: "1.2.5.3", level: 4, parent: E1_2_5,
  pcf_id: 10051,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("draw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: TeamPlan, words: "handing work from one role to the next" }, {
    start: proposed({ none: "no record says what makes one role hand its work to the next" }, TEMPLATE_DRAFT),
    uses: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    steps: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    result: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    watched: proposed({ none: "nothing measures how well work passes from role to role" }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TeamPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E1_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess hand - off activity", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10052, name: "Perform organization redesign workshops"
// APQC PCF 8.0, element 10052, definition: "Organizing workshop sessions to adopt organizational redesign. Communicate the organizational structure and mapping of responsibilities against job roles in order to facilitate an effective understanding among personnel. Use a collaborative process that may include participative workshop sessions."
// Ours, printed from the slots below, name: "Hold each event for redesigning the organization"
// Ours, printed from the slots below, definition: "Hold each event for redesigning the organization, so that the people redesigning the organization needs settle in one sitting what they could not settle apart. What it is for is stated by the meeting record and the long term strategy record. Who must be there is stated by the meeting record. When and where is stated by the meeting record. What is gone through is stated by the meeting record. What came out of it is stated by the meeting record and the organizational design decision. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_4: Element = {
  id: "1.2.5.4", level: 4, parent: E1_2_5,
  pcf_id: 10052,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.47), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: OrgUnit, words: "redesigning the organization" }, {
    purpose: proposed([{ record: Meeting }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    people: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed([{ record: Meeting }, { decision: OrganizationalDesignDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("facilitate an effective understanding among personnel", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10053, name: "Design the relationships between organizational units"
// APQC PCF 8.0, element 10053, definition: "Fleshing out the connections and dependencies among the various units of the organization. Delineate the relationship among business units or process frameworks within the organization, in terms of activities, synergies, and shared resources and responsibilities. Formalize relationships among business units so that any mutual coherence is clearly understood and can be attended to."
// Ours, printed from the slots below, name: "Settle the design of the links between the groups in the business"
// Ours, printed from the slots below, definition: "Settle the design of the links between the groups in the business, so that whoever makes the links between the groups in the business knows what to make, and it does what it is for once made. What it must do is stated by the long term strategy record. Its parts, and how they fit, are stated by the organizational design decision. How it behaves in use is stated by the organizational design decision. What it must stay within is stated by the delegation record. Why this was chosen is stated by the organizational design decision. That it works is shown by nothing, because nothing shows how well the groups work together once the links are drawn. It is approved only by the decision rights record. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, goal and long term strategy records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_5: Element = {
  id: "1.2.5.5", level: 4, parent: E1_2_5,
  pcf_id: 10053,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: OrgUnit, words: "the links between the groups in the business" }, {
    does: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    limits: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    why: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ none: "nothing shows how well the groups work together once the links are drawn" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("any mutual coherence is clearly understood", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10054, name: "Develop role analysis and activity diagrams for key processes"
// APQC PCF 8.0, element 10054, definition: "Creating an understanding of the fit between job roles and organizational processes in order to properly place personnel. Deconstruct key processes into constituent activities and examine job-related roles. Take cues from Develop role activity diagrams to assess hand-off activity [10051]. Map appropriate positions against these important processes, which in turn expedite the deployment of staff members."
// Ours, printed from the slots below, name: "Define each role in the work that matters most"
// Ours, printed from the slots below, definition: "Define each role in the work that matters most, so that every part of the work that matters most has one holder who knows it is theirs. What its holder answers for is stated by the team plan record and the process record. What its holder may decide is stated by the team plan record and the delegation record. What its holder must be able to do is stated by the validation team record. Who holds it is stated by the team plan record. Who oversees it is stated by the org unit record. Who stands in is stated by nothing, because no record says who stands in when a holder is away. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan and validation team records. It is held to the delegation and decision rights records. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_6: Element = {
  id: "1.2.5.6", level: 4, parent: E1_2_5,
  pcf_id: 10054,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: Process, words: "the work that matters most" }, {
    does: proposed([{ record: TeamPlan }, { record: Process }], TEMPLATE_DRAFT),
    may: proposed([{ record: TeamPlan }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ record: ValidationTeam }, TEMPLATE_DRAFT),
    holder: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record says who stands in when a holder is away" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: ValidationTeam, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("properly place personnel", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10055, name: "Assess organizational implication of feasible alternatives"
// APQC PCF 8.0, element 10055, definition: "Probing the repercussions of all practicable organizational design options. Analyze the significance and impact of workable organizational structure options. Closely examine the long-term impact of these frameworks over the functioning of the organization."
// Ours, printed from the slots below, name: "Carry out the assessment of each other way the business could be organized"
// Ours, printed from the slots below, definition: "Carry out the assessment of each other way the business could be organized, so that whether each other way the business could be organized is good enough is known from evidence, and something is done about it. What is looked at is stated by the organizational design decision. It is held against the goal record and the long term strategy record. The evidence is stated by the team plan record. What was found is stated by the organizational design decision. Who judges is stated by the decision rights record. What is done about it is stated by the organizational design decision. It starts when the long-term strategy changes or the team plan no longer covers the goals. It reads the team plan, goal and long term strategy records. It is held to the decision rights record. The strategy agent performs it. It records the organizational design decision."
export const e1_2_5_7: Element = {
  id: "1.2.5.7", level: 4, parent: E1_2_5,
  pcf_id: 10055,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: OrganizationalDesignDecision, words: "each other way the business could be organized" }, {
    of: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    found: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrganizationalDesignDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10056, name: "Migrate to new organization"
// APQC PCF 8.0, element 10056, definition: "Embracing and ratifying a new organizational structure. (Assume the new framework to be the best fit through Assess the organizational implications of feasible alternatives [10055].)"
// Ours, printed from the slots below, name: "Ask for each change to the way the business is organized"
// Ours, printed from the slots below, definition: "Ask for each change to the way the business is organized, so that the way the business is organized is altered on purpose, and what depended on the old way still works. What is altered is stated by the organizational design decision and the team plan record. Why it is made is stated by the organizational design decision. Whom and what it touches is stated by the team plan record. What could go wrong is stated by nothing, because no record says what could go wrong in the move to the new organization. How it is undone is stated by nothing, because no record says how the business would go back to the old organization. It is approved only by the decision rights record. That it took hold is shown by the org unit record. It starts when the organizational design decision is taken. It reads the organizational design and team plan records. It is held to the delegation and decision rights records. The strategy agent performs it. It raises a team plan request."
export const e1_2_5_8: Element = {
  id: "1.2.5.8", level: 4, parent: E1_2_5,
  pcf_id: 10056,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: OrganizationalDesignDecision, words: "the way the business is organized" }, {
    from_to: proposed([{ decision: OrganizationalDesignDecision }, { record: TeamPlan }], TEMPLATE_DRAFT),
    reason: proposed({ decision: OrganizationalDesignDecision }, TEMPLATE_DRAFT),
    touches: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong in the move to the new organization" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how the business would go back to the old organization" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OrganizationalDesignDecision, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
