import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_7 } from "../../../capabilities/handles.ts";
import { E7_8, E7_8_2, E7_8_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { Founder, SurveyScoreComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { InternalTerms } from "../../../../records/types/internal-terms.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";

const SendEmployeeMessageRequest = owed("send-employee-message", "request", "a request kind with no module yet", "send employee message");
const PlannedMessageDue = owed("planned-message-due", "trigger", "a schedule with no module yet", "a planned message falls due");

// APQC PCF 8.0, element 10532, name: "Deliver employee communications"
// APQC PCF 8.0, element 10532, definition: "Implementing the communication plan for employees. Initiate dialogues and engagement by monitoring the exchange of ideas and opinions, the development of personal relationships, etc."
// Ours, printed from the slots below, name: "Send the communication about the news planned for employees"
// Ours, printed from the slots below, definition: "Send the communication about the news planned for employees, so that the people the news planned for employees matters to know what they need to know, in time to use it. Whom it is for is stated by the employee communication record. What it says is stated by the employee communication record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by a request to send employee message that process 7.8.3 raises. What it changed is seen from survey score, which process 7.8.2 computes. It goes out only once approved by the publication policy record. It starts when a planned message falls due. It reads the employee communication record. It is held to the publication policy and internal terms records. The founder performs it. It raises a request to send employee message."
export const e7_8_3: Element = {
  id: "7.8.3", level: 3, parent: E7_8,
  pcf_id: 10532,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: EmployeeCommunication, words: "the news planned for employees" }, {
    audience: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    message: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ request: SendEmployeeMessageRequest, raised_by: E7_8_3 }, TEMPLATE_DRAFT),
    effect: proposed({ computed: SurveyScoreComputation, from: E7_8_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SendEmployeeMessageRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: EmployeeCommunication, place: "inside" }], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PlannedMessageDue }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
