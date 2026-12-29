import { E8_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, RiskReportingDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";

// APQC PCF 8.0, element 20727, name: "Establish communication standards"
// APQC PCF 8.0, element 20727, definition: "Establishing standards for communications within the organization which creates the road map for successful understanding of strategic initiatives for both business units and information technology services."
// Ours, printed from the slots below, name: "Set the policy on talk between IT and the rest of the business"
// Ours, printed from the slots below, definition: "Set the policy on talk between IT and the rest of the business, so that every case of talk between IT and the rest of the business is decided the same way, without asking each time. The rules are stated by the risk reporting decision. Whom and what they bind is stated by the risk reporting decision. The figures it fixes are stated by nothing, because the way IT talks with the business is held to no figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from nothing, because nothing checks whether IT news went out the agreed way. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision on risk reporting names no date to read it again. It starts when the policy record is written. It reads the policy, risk reporting, service, process and incident records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the risk reporting decision."
export const e8_3_3_7: Element = {
  id: "8.3.3.7", level: 4, parent: E8_3_3,
  pcf_id: 20727,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: RiskReportingDecision, words: "talk between IT and the rest of the business" }, {
    rules: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    binds: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    limits: proposed({ none: "the way IT talks with the business is held to no figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ none: "nothing checks whether IT news went out the agreed way" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision on risk reporting names no date to read it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskReportingDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: RiskReportingDecision, place: "inside" },
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
