import { E8_5_3, E8_5_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArchitectureConformance, ItAgent, PolicyExceptionRequest } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";

// APQC PCF 8.0, element 20807, name: "Manage architectural exceptions"
// APQC PCF 8.0, element 20807, definition: "Identifying and resolving any architectural exceptions. Address the internal inquiries related to architecture that cannot be addressed immediately. Research inquiries that require the need of exceptional methods."
// Ours, printed from the slots below, name: "Answer each request for leave to depart from a software design rule"
// Ours, printed from the slots below, definition: "Answer each request for leave to depart from a software design rule, so that whoever asks for leave to depart from a software design rule gets a fair answer in time. Who asks is stated by the policy exception record. What is asked is stated by a policy exception request that activity 8.5.3.8 raises. What entitles them to it is stated by the policy exception record. Who may answer it is stated by the policy exception record and the decision rights record. By when it is answered is stated by nothing, because a request to depart from a rule says when the leave ends, and not when it is answered. The answer, and why, is stated by the policy exception record. It starts when the architecture conformance record is written or the configuration item record is written. It reads the architecture principle, architecture conformance, policy and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the request record. It raises a policy exception request."
export const e8_5_3_8: Element = {
  id: "8.5.3.8", level: 4, parent: E8_5_3,
  pcf_id: 20807,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: PolicyException, words: "leave to depart from a software design rule" }, {
    asker: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    asked: proposed({ request: PolicyExceptionRequest, raised_by: E8_5_3_8 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    answered_by: proposed([{ record: PolicyException }, { record: DecisionRights }], TEMPLATE_DRAFT),
    due: proposed({ none: "a request to depart from a rule says when the leave ends, and not when it is answered" }, TEMPLATE_DRAFT),
    answer: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ArchitectureConformance, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
