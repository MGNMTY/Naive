import { E13_9_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EhsPolicyDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11190, name: "Create EHS policy"
// APQC PCF 8.0, element 11190, definition: "Creating a plan for managing the environmental, health, and safety impact of products/services. Establish minimum requirements for the organization regarding the environment at large and the health and safety of employees. Develop policies, written procedures, and supporting tools to dictate how the organization will meet policy requirements."
// Ours, printed from the slots below, name: "Write the policy on safe work and care for the environment"
// Ours, printed from the slots below, definition: "Write the policy on safe work and care for the environment, so that every case of safe work and care for the environment is decided the same way, without asking each time. The rules are stated by the EHS policy decision. Whom and what they bind is stated by the EHS policy decision. The figures it fixes are stated by the EHS policy decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the ehs event record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when the EHS impacts are known or an EHS event happens. It reads the obligation and risk records. It is held to the decision rights record. The founder performs it. It writes the process and request records. It records the EHS policy decision."
export const e13_9_2_3: Element = {
  id: "13.9.2.3", level: 4, parent: E13_9_2,
  pcf_id: 11190,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: EhsEvent, words: "safe work and care for the environment" }, {
    rules: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    binds: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    limits: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: EhsPolicyDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_9_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to dictate how the organization will meet policy requirements", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
