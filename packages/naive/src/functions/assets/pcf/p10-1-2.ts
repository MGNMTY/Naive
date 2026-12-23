// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_1, E10_1_2, E10_1_2_5, E10_2_1, E10_2_2 } from "./handles.ts";
import { E13_2_3, E13_8_2 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_4_1 } from "../../finance/pcf/handles.ts";
import { E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, CostTemplate, DecisionTemplate, PlanTemplate, ProjectTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../records/types/property-option.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PropertySelectionDecision = owed("property-selection", "decision", "a decision kind with no module yet", "property selection");
const PropertyStrategy = owed("property-strategy", "record-type", "the function views name it; its schema is not built");
const PlanConstructionRequest = owed("plan-construction", "request", "a request kind with no module yet", "plan construction");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BuildBuyOrLeaseDecisionChoseSpace = owed("build-buy-or-lease-decision-chose-space", "trigger", "an event with no module yet", "the build, buy or lease decision chooses a space");
const TeamOutgrewSpace = owed("team-outgrew-space", "trigger", "an event with no module yet", "the team outgrows the current space");

// APQC PCF 8.0, element 10943, name: "Plan facility"
// APQC PCF 8.0, element 10943, definition: "Recognizing the needs of facility users in order to construct a project proposal that meets those needs."
// Ours, printed from the slots below, name: "Make the plan for choosing the next place to work and getting it ready"
// Ours, printed from the slots below, definition: "Make the plan for choosing the next place to work and getting it ready, so that those who work on choosing the next place to work and getting it ready reach one result by a date, and each knows their part. The result it is meant to reach is stated by the property strategy record. The work that gets there is stated by the property option record and the work order record. Who does each part is stated by the work order record. By when each part is done is stated by the property option record and the work order record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the choice of a place takes for granted. Whether it is on course is seen from the property option record. It is approved only by the decision rights record. It starts when the build, buy or lease decision chooses a space or the team outgrows the current space. It reads the property strategy, budget, team plan, risk and lease records. It is held to the decision rights record. The assets agent performs it. It writes the property option, property strategy, lease and work order records. It records the property selection decision. It raises a request to plan construction."
export const e10_1_2: Element = {
  id: "10.1.2", level: 3, parent: E10_1,
  pcf_id: 10943,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: PropertyOption, words: "choosing the next place to work and getting it ready" }, {
    result: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    work: proposed([{ record: PropertyOption }, { record: WorkOrder }], TEMPLATE_DRAFT),
    who: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    dates: proposed([{ record: PropertyOption }, { record: WorkOrder }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the choice of a place takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: Lease, type: "stored", place: "inside" },
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: PropertySelectionDecision, type: "stored", place: "inside" },
    { record: PlanConstructionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Lease, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BuildBuyOrLeaseDecisionChoseSpace },
    { kind: "event", ref: TeamOutgrewSpace },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_4_1,"kind":"input"},{"to":E10_2_1,"kind":"input"},{"to":E13_2_3,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E10_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10958, name: "Design facility"
// APQC PCF 8.0, element 10958, definition: "Preparing and analyzing different designs for a facility in order to finalize which design will be the most suitable option."
// Ours, printed from the slots below, name: "Write each requirement of the space the team and its equipment need"
// Ours, printed from the slots below, definition: "Write each requirement of the space the team and its equipment need, so that whoever makes the space the team and its equipment need, and whoever checks it, mean the same thing by done. What must hold is stated by the property strategy record. Where it comes from is stated by the team plan record. What must meet it is stated by the property option record. By when it must hold is stated by the team plan record. That it holds is shown by the property option record. It is changed or dropped only by the decision rights record. It starts when the build, buy or lease decision chooses a space or the team outgrows the current space. It reads the property strategy and team plan records. It is held to the decision rights record. The assets agent performs it. It writes the property strategy record."
export const e10_1_2_1: Element = {
  id: "10.1.2.1", level: 4, parent: E10_1_2,
  pcf_id: 10958,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: PropertyStrategy, words: "the space the team and its equipment need" }, {
    must_hold: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    met_by: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    due: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PropertyStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("finalize which design will be the most suitable option", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10959, name: "Analyze budget"
// APQC PCF 8.0, element 10959, definition: "Evaluating the feasibility of budgets prepared for the construction of facilities."
// Ours, printed from the slots below, name: "Work out the cost of each place on the shortlist"
// Ours, printed from the slots below, definition: "Work out the cost of each place on the shortlist, so that the business knows what each place on the shortlist really takes, and whether it is worth it. The amount is stated by the property option record. What makes it go up or down is stated by the property option record. What it buys is stated by the property option record. What it is charged to is stated by the budget record. What is done about it is stated by the property selection decision. It starts when the build, buy or lease decision chooses a space or the team outgrows the current space. It reads the property option, budget and lease records. It is held to the decision rights record. The assets agent performs it. It writes the property option record."
export const e10_1_2_2: Element = {
  id: "10.1.2.2", level: 4, parent: E10_1_2,
  pcf_id: 10959,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: PropertyOption, words: "each place on the shortlist" }, {
    amount: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    cause: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    buys: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ decision: PropertySelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PropertyOption, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10960, name: "Select property"
// APQC PCF 8.0, element 10960, definition: "Assessing and choosing the appropriate property. Analyze the property requirements. Review the available property options. Finalize the most suitable option."
// Ours, printed from the slots below, name: "Make the decision about which place on the shortlist to take"
// Ours, printed from the slots below, definition: "Make the decision about which place on the shortlist to take, so that the choice about which place on the shortlist to take is made once, by the one who may make it, for reasons that can be read later. The question is stated by the property strategy record. What could be chosen is stated by the property option record. The options are judged by the property strategy record and the budget record. What is known about each option is stated by the property option record and the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by the lease record. It starts when the property strategy record is written. It reads the property option, property strategy and risk records. It is held to the decision rights record. The founder performs it. It writes the property option record. It records the property selection decision."
export const e10_1_2_3: Element = {
  id: "10.1.2.3", level: 4, parent: E10_1_2,
  pcf_id: 10960,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PropertyOption, words: "which place on the shortlist to take" }, {
    question: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    options: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PropertyStrategy }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: PropertyOption }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Lease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: PropertySelectionDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: PropertyStrategy, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10961, name: "Negotiate terms for facility"
// APQC PCF 8.0, element 10961, definition: "Discussing the terms and conditions of facilities to be occupied according to the business requirements and availability of budgets."
// Ours, printed from the slots below, name: "Negotiate the agreement on the rent and terms of the chosen place"
// Ours, printed from the slots below, definition: "Negotiate the agreement on the rent and terms of the chosen place, so that each side knows what it promised about the rent and terms of the chosen place, and can hold the other to it. Who is bound is stated by the lease record. What each side must do is stated by the lease record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the lease record. Whether it is kept is seen from the spend register record. What follows when it is not kept is stated by the lease record. It starts when the property selection decision is taken or the property option record is written. It reads the property selection and property option records. It is held to the decision rights record. The founder performs it. It writes the lease record."
export const e10_1_2_4: Element = {
  id: "10.1.2.4", level: 4, parent: E10_1_2,
  pcf_id: 10961,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.41), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: Lease, words: "the rent and terms of the chosen place" }, {
    parties: proposed({ record: Lease }, TEMPLATE_DRAFT),
    promises: proposed({ record: Lease }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Lease }, TEMPLATE_DRAFT),
    kept: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    broken: proposed({ record: Lease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Lease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertySelectionDecision, place: "inside" },
    { record: PropertyOption, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10962, name: "Manage construction or modification to building"
// APQC PCF 8.0, element 10962, definition: "Constructing the buildings. Manage renovations according to requirements and demands."
// Ours, printed from the slots below, name: "Manage the project for fitting out or altering the chosen place"
// Ours, printed from the slots below, definition: "Manage the project for fitting out or altering the chosen place, so that fitting out or altering the chosen place is finished once, on time, for what was agreed. What it makes is stated by the property strategy record and the work order record. What is in it and out of it is stated by the work order record and a request to plan construction that activity 10.1.2.5 raises. When it starts and ends is stated by the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the property strategy record is written or the lease record is written. It reads the property strategy and lease records. It is held to the decision rights record. The assets agent performs it. It writes the work order record. It raises a request to plan construction."
export const e10_1_2_5: Element = {
  id: "10.1.2.5", level: 4, parent: E10_1_2,
  pcf_id: 10962,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "fitting out or altering the chosen place" }, {
    result: proposed([{ record: PropertyStrategy }, { record: WorkOrder }], TEMPLATE_DRAFT),
    scope: proposed([{ record: WorkOrder }, { request: PlanConstructionRequest, raised_by: E10_1_2_5 }], TEMPLATE_DRAFT),
    dates: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: PlanConstructionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
