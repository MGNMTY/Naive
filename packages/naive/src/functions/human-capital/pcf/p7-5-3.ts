// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5, E7_5_1_7, E7_5_3, E7_5_3_1, E7_7_6 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PolicyTemplate, ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementAndRetentionIndicatorsComputation = owed("engagement-and-retention-indicators", "computation", "a computation with no module yet");
const HoursWorkedComputation = owed("hours-worked", "computation", "a computation with no module yet");
const WorkforceProgramsDecision = owed("workforce-programs", "decision", "a decision kind with no module yet", "workforce programs");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const RetentionIndicatorCrossedLine = owed("retention-indicator-crossed-line", "trigger", "an event with no module yet", "retention indicators cross a line");
const RewardsProgramNamed = owed("rewards-program-named", "trigger", "an event with no module yet", "the decision on total compensation and rewards names a program");

// APQC PCF 8.0, element 21439, name: "Manage employee assistance and retention"
// APQC PCF 8.0, element 21439, definition: "Managing activities centered around delivering programs to support work/life balance for employees; developing family support systems; reviewing retention and motivation indicators; and reviewing compensation plans."
// Ours, printed from the slots below, name: "Manage the program for helping people stay with the business"
// Ours, printed from the slots below, definition: "Manage the program for helping people stay with the business, so that the separate work on helping people stay with the business adds up to one lasting benefit. The benefit it serves is stated by the workforce programs decision. The work it holds together is stated by the compensation plan record. Who takes part is stated by the people record. The rules it runs by are stated by the compensation plan record. The money it may use is stated by the budget record. Whether the benefit comes is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is changed or ended only by the decision rights record. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan, people and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3: Element = {
  id: "7.5.3", level: 3, parent: E7_5,
  pcf_id: 21439,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: People, words: "helping people stay with the business" }, {
    benefit: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RewardsProgramNamed },
    { kind: "event", ref: RetentionIndicatorCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support work / life balance for employees", DEFINITION_CUE, 0.91),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10508, name: "Deliver programs to support work/life balance for employees"
// APQC PCF 8.0, element 10508, definition: "Designing programs that prompt proper balance between work (i.e., career and ambition) and lifestyle (i.e., health, pleasure, leisure, family, and spiritual development/meditation). Account for dependent care, flexible working arrangements, leaves of absence, on-the-job training, etc."
// Ours, printed from the slots below, name: "Deliver the program for balancing work with life outside it"
// Ours, printed from the slots below, definition: "Deliver the program for balancing work with life outside it, so that the separate work on balancing work with life outside it adds up to one lasting benefit. The benefit it serves is stated by the workforce programs decision. The work it holds together is stated by the compensation plan record. Who takes part is stated by the people record. The rules it runs by are stated by the compensation plan record. The money it may use is stated by the budget record. Whether the benefit comes is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is changed or ended only by the decision rights record. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan, people and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3_1: Element = {
  id: "7.5.3.1", level: 4, parent: E7_5_3,
  pcf_id: 10508,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: People, words: "balancing work with life outside it" }, {
    benefit: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support work / life balance for employees", DEFINITION_CUE, 0.98),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21440, name: "Manage flexible working"
// APQC PCF 8.0, element 21440, definition: "Creation and execution of a plan that might allow for work from home days, or alternate hours."
// Ours, printed from the slots below, name: "Manage the policy on working from home or at other hours"
// Ours, printed from the slots below, definition: "Manage the policy on working from home or at other hours, so that every case of working from home or at other hours is decided the same way, without asking each time. The rules are stated by the compensation plan record. Whom and what they bind is stated by the compensation plan record. The figures it fixes are stated by the compensation plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from hours worked, which process 7.7.6 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record says when the rules on flexible work are read again. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3_1_1: Element = {
  id: "7.5.3.1.1", level: 5, parent: E7_5_3_1,
  pcf_id: 21440,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: CompensationPlan, words: "working from home or at other hours" }, {
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    binds: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: HoursWorkedComputation, from: E7_7_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the rules on flexible work are read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21709, name: "Manage transportation programs and services"
// APQC PCF 8.0, element 21709, definition: "Managing transportation-related programs and services provided to employees to support commuting, mobility, and work/life balance objectives."
// Ours, printed from the slots below, name: "Manage the program for employees' travel to and from work"
// Ours, printed from the slots below, definition: "Manage the program for employees' travel to and from work, so that the separate work on employees' travel to and from work adds up to one lasting benefit. The benefit it serves is stated by the compensation plan record. The work it holds together is stated by the compensation plan record. Who takes part is stated by the people record. The rules it runs by are stated by the compensation plan record. The money it may use is stated by the budget record. Whether the benefit comes is seen from nothing, because no reading says whether help with travel makes work easier to get to. It is changed or ended only by the decision rights record. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3_1_2: Element = {
  id: "7.5.3.1.2", level: 5, parent: E7_5_3_1,
  pcf_id: 21709,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: CompensationPlan, words: "employees' travel to and from work" }, {
    benefit: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether help with travel makes work easier to get to" }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support commuting", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10509, name: "Develop employee and family support systems"
// APQC PCF 8.0, element 10509, definition: "Creating a support structure that aligns with local and federal laws that allow for support for families. This could include things like maternity leave, care for a family member, or in some cases, extended sick leave."
// Ours, printed from the slots below, name: "Develop the program for time off and help for employees who care for a family"
// Ours, printed from the slots below, definition: "Develop the program for time off and help for employees who care for a family, so that the separate work on time off and help for employees who care for a family adds up to one lasting benefit. The benefit it serves is stated by the compensation plan record. The work it holds together is stated by the compensation plan record. Who takes part is stated by the people record. The rules it runs by are stated by the compensation plan record and the obligation record. The money it may use is stated by the budget record. Whether the benefit comes is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is changed or ended only by the decision rights record. It starts when the decision on total compensation and rewards names a program or retention indicators cross a line. It reads the compensation plan, people and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_3_2: Element = {
  id: "7.5.3.2", level: 4, parent: E7_5_3,
  pcf_id: 10509,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: CompensationPlan, words: "time off and help for employees who care for a family" }, {
    benefit: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed([{ record: CompensationPlan }, { record: Obligation }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompensationPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
