import { E8_3_3, E8_3_3_8, E8_3_3_9 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessment, ItThreatAssessmentComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 20942, name: "Create and maintain IT security policies, standards, and procedures"
// APQC PCF 8.0, element 20942, definition: "Develop and maintain an architecture for securing and ensuring the privacy of data flows throughout the organization. Create, test, evaluate, and implement IT security policies to ensure the safe use of IT services and solutions."
// Ours, printed from the slots below, name: "Keep the policy on the safe use of company systems"
// Ours, printed from the slots below, definition: "Keep the policy on the safe use of company systems, so that every case of the safe use of company systems is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from it threat assessment, which activity 8.3.3.8 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for using and changing company systems safely, so that using and changing company systems safely comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the process record. Whether it goes right is seen from it threat assessment, which activity 8.3.3.9 computes. Who answers for it is stated by the process record. It starts when the it threat assessment record is written. It reads the obligation, risk, policy and it threat assessment records. It is held to the decision rights record. The IT agent performs it. It writes the policy record."
export const e8_3_3_4: Element = {
  id: "8.3.3.4", level: 4, parent: E8_3_3,
  pcf_id: 20942,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "the safe use of company systems" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Process, words: "using and changing company systems safely" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed({ record: Process }, TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: Process }, TEMPLATE_DRAFT),
      watched: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_9 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the safe use of IT services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
