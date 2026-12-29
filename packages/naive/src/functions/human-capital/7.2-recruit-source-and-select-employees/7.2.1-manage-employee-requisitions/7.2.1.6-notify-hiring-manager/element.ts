import { E7_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";
import { Relationship } from "../../../../../records/types/relationship.record.ts";

const JobRequisitionChangedState = owed("job-requisition-changed-state", "trigger", "an event with no module yet", "a job requisition changes state");

// APQC PCF 8.0, element 10451, name: "Notify hiring manager"
// APQC PCF 8.0, element 10451, definition: "Informing and communicating with the hiring manager. Notify the manager responsible for the hiring process in cases of any new position openings or changes."
// Ours, printed from the slots below, name: "Send the communication about a new or changed hiring request"
// Ours, printed from the slots below, definition: "Send the communication about a new or changed hiring request, so that the people a new or changed hiring request matters to know what they need to know, in time to use it. Whom it is for is stated by the job requisition record. What it says is stated by the job requisition record. In whose name it is sent is stated by nothing, because the notice goes out by itself and in nobody's name. Where and when it reaches them is stated by nothing, because no record says where the notice reaches the hiring manager. What it changed is seen from the job requisition record. It goes out only once approved by nothing, because the notice goes out by itself as soon as the request changes. It starts when a job requisition changes state. It reads the job requisition record. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition and relationship records."
export const e7_2_1_6: Element = {
  id: "7.2.1.6", level: 4, parent: E7_2_1,
  pcf_id: 10451,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: JobRequisition, words: "a new or changed hiring request" }, {
    audience: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    message: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    sender: proposed({ none: "the notice goes out by itself and in nobody's name" }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where the notice reaches the hiring manager" }, TEMPLATE_DRAFT),
    effect: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "the notice goes out by itself as soon as the request changes" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: JobRequisition, type: "stored", place: "inside" }, { record: Relationship, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: JobRequisition, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: JobRequisitionChangedState }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
