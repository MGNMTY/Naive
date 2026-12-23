// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E11, E11_4_4 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ContinuityTemplate } from "../../metamodel/head-nouns.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContinuityCoverageComputation = owed("continuity-coverage", "computation", "a computation with no module yet");
const RecoveryLimitsDecision = owed("recovery-limits", "decision", "a decision kind with no module yet", "recovery limits");

// APQC PCF 8.0, element 11216, name: "Manage business resiliency"
// APQC PCF 8.0, element 11216, definition: "Including the processes required to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat. Develop a more dynamic, strategic, and integrated approach to managing compliance obligations. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the continuity of the business"
// Ours, printed from the slots below, definition: "Manage the continuity of the business, so that the business keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by the continuity plan record and the risk record. How long it may stop is stated by the recovery limits decision and the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record says who may declare that a disruption has begun. That it works is shown by the exercise record and continuity coverage, which process 11.4.4 computes. It starts when customers first depend on the business, a product changes, a service level changes, recovery limits are set, a continuity exercise falls due, a continuity plan's review date arrives, an exercise of a continuity plan is recorded, a dependency changes, a policy changes, a control changes, an obligation changes, a risk changes, a legal hold changes, a policy exception changes or a continuity plan changes. It reads the product, service level, support policy, relationship, connection, people, policy, control, obligation, risk, legal hold, policy exception and publication policy records. It is held to the decision rights and publication policy records. The risk and compliance agent performs it. It writes the exercise and continuity plan records. It records the recovery limits decision. It raises a recovery prerequisites request and a request to adopt control set. It computes continuity coverage. It compiles function control set."
export const e11_4: Element = {
  id: "11.4", level: 2, parent: E11,
  pcf_id: 11216,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the business" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed([{ record: ContinuityPlan }, { record: Risk }], TEMPLATE_DRAFT),
    time: proposed([{ decision: RecoveryLimitsDecision }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record says who may declare that a disruption has begun" }, TEMPLATE_DRAFT),
    tested: proposed([{ record: Exercise }, { computed: ContinuityCoverageComputation, from: E11_4_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to rapidly adapt and respond to any internal or external opportunity , demand , disruption , or threat", DEFINITION_CUE, 0.92),
  arrows: derived(readersOfWhatItWrites),
};
