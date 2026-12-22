// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E11, E11_1_2_2, E11_1_2_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { RiskTemplate } from "../../metamodel/head-nouns.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExpectedLossComputation = owed("expected-loss", "computation", "a computation with no module yet");
const RisksDueComputation = owed("risks-due", "computation", "a computation with no module yet");
const RiskTreatmentDecision = owed("risk-treatment", "decision", "a decision kind with no module yet", "risk treatment");

// APQC PCF 8.0, element 17060, name: "Manage enterprise risk"
// APQC PCF 8.0, element 17060, definition: "Creating requisite frameworks and coordinating all risk management activities for the entire organization and each function. Manage the enterprise risk by outlining the risk policies and procedures. Monitor and communicate all risk management activities. Encourage correspondence among the business units. Manage the risk of all business units and functions."
// Ours, printed from the slots below, name: "Manage each risk to the goals and daily work of the business"
// Ours, printed from the slots below, definition: "Manage each risk to the goals and daily work of the business, so that what could harm the goals and daily work of the business is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record and risks due, which activity 11.1.2.5 computes. It starts when the intake of a new business is finished, the risk policy's review date arrives, a goal changes, the risk policy is accepted, a quarter ends and the quarterly risk review is due, an incident names a new risk, an audit finding names a new risk, an exercise names a new risk, a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the decision rights, goal, constraints, incident, audit finding, exercise, process and money summary records. It is held to the venture phase, risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the policy, risk and control records. It records the risk tolerance and risk treatment decisions. It raises a board agenda request, a risk tool request, a request to adopt risk policy, a request to review function risks, an objective request and a control for a treatment request. It computes expected loss, risk treatment status, risk process conformance and risks due. It compiles risk register document."
export const e11_1: Element = {
  id: "11.1", level: 2, parent: E11,
  pcf_id: 17060,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the goals and daily work of the business" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
