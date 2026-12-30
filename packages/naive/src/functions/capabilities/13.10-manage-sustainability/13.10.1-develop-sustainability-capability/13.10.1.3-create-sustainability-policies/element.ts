import { E13_10_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, LongTermStrategy, SustainabilityPolicyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21595, name: "Create sustainability policies"
// APQC PCF 8.0, element 21595, definition: "Establishing, documenting, and communicating sustainability policies. Develop policies, written procedures, and supporting tools to dictate how the organization will meet policy requirements."
// Ours, printed from the slots below, name: "Write the policy on choices that touch people or the environment"
// Ours, printed from the slots below, definition: "Write the policy on choices that touch people or the environment, so that every case of choices that touch people or the environment is decided the same way, without asking each time. The rules are stated by the sustainability policy decision. Whom and what they bind is stated by the sustainability policy decision. The figures it fixes are stated by the sustainability policy decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the metric record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy and obligation records. It is held to the decision rights record. The founder performs it. It writes the process and request records. It records the sustainability policy decision."
export const e13_10_1_3: Element = {
  id: "13.10.1.3", level: 4, parent: E13_10_1,
  pcf_id: 21595,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "choices that touch people or the environment" }, {
    rules: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    binds: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    limits: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: Metric }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_10_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to dictate how the organization will meet policy requirements", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
