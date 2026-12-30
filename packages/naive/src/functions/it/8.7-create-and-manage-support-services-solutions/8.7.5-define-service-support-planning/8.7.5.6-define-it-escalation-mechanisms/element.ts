import { E8_7_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EscalationDecision, Founder } from "../../../../shared/owed.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20900, name: "Define IT escalation mechanisms"
// APQC PCF 8.0, element 20900, definition: "Determining mechanisms to report for a higher degree of decision making depending on the criticality of IT escalations. Define the processes and procedures needed to follow for IT escalation at different levels. Convey the mechanisms within the organization."
// Ours, printed from the slots below, name: "Define the process for passing an IT problem up to someone who can decide it"
// Ours, printed from the slots below, definition: "Define the process for passing an IT problem up to someone who can decide it, so that passing an IT problem up to someone who can decide it comes out the same way each time, whoever does the work. What starts it is stated by the support policy record. What it takes in is stated by the service request record and the incident record. The steps are stated by the escalation decision. The rules it is held to are stated by the support policy record. What comes out is stated by the service request record and the incident record. Whether it goes right is seen from the postmortem record. Who answers for it is stated by the team plan record. It starts when a period ends or a support case could have run long since the last run. It reads the support policy, team plan, postmortem and service records. The founder performs it. It writes the request record. It records the escalation decision."
export const e8_7_5_6: Element = {
  id: "8.7.5.6", level: 4, parent: E8_7_5,
  pcf_id: 20900,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: SupportPolicy, words: "passing an IT problem up to someone who can decide it" }, {
    start: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    steps: proposed({ decision: EscalationDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    result: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    watched: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EscalationDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
