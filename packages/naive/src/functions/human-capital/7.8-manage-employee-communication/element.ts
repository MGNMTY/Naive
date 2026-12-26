import { E7, E7_8_2 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { SurveyScoreComputation } from "../../shared/owed.ts";
import { EmployeeCommunication } from "../../../records/types/employee-communication.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 21451, name: "Manage employee communication"
// APQC PCF 8.0, element 21451, definition: "Creating an effective plan that initiates and promotes communication and engagement among the employees and between employees and management."
// Ours, printed from the slots below, name: "Manage the communication about life and work at the business"
// Ours, printed from the slots below, definition: "Manage the communication about life and work at the business, so that the people life and work at the business matters to know what they need to know, in time to use it. Whom it is for is stated by the employee communication record. What it says is stated by the employee communication record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the employee communication record. What it changed is seen from survey score, which process 7.8.2 computes. It goes out only once approved by the publication policy record. It starts when the strategy changes, the team plan changes, a period starts, the communication plan's survey date arrives, retention indicators cross a line or a planned message falls due. It reads the goal, values, marketing brand and people records. It is held to the consent, publication policy and internal terms records. The human capital agent performs it. It writes the employee communication, employee survey and employee survey response records. It raises a request to send employee message. It computes survey score."
export const e7_8: Element = {
  id: "7.8", level: 2, parent: E7,
  pcf_id: 21451,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: EmployeeCommunication, words: "life and work at the business" }, {
    audience: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    message: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
    effect: proposed({ computed: SurveyScoreComputation, from: E7_8_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
