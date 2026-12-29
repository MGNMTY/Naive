import { E7_2_1, E7_2_1_4, E7_2_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelYieldComputation, HumanCapitalAgent, PublishPostingRequest, StakeholderProfile } from "../../../../shared/owed.ts";
import { InternalTerms } from "../../../../../records/types/internal-terms.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10448, name: "Post job requisitions"
// APQC PCF 8.0, element 10448, definition: "Posting and advertising job descriptions. Display open job descriptions internally and externally. Use public portals, online portals, and websites to upload these requisitions in order for applications to be received."
// Ours, printed from the slots below, name: "Publish the communication about an open job"
// Ours, printed from the slots below, definition: "Publish the communication about an open job, so that the people an open job matters to know what they need to know, in time to use it. Whom it is for is stated by the stakeholder profile record. What it says is stated by the job requisition record and the role record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the job requisition record and a request to publish posting that activity 7.2.1.4 raises. What it changed is seen from channel yield, which activity 7.2.2.6 computes. It goes out only once approved by the publication policy record. It starts when the team plan opens a person seat. It reads the job requisition and role records. It is held to the publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record. It raises a request to publish posting."
export const e7_2_1_4: Element = {
  id: "7.2.1.4", level: 4, parent: E7_2_1,
  pcf_id: 10448,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("publish", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: JobRequisition, words: "an open job" }, {
    audience: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    message: proposed([{ record: JobRequisition }, { record: Role }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed([{ record: JobRequisition }, { request: PublishPostingRequest, raised_by: E7_2_1_4 }], TEMPLATE_DRAFT),
    effect: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: PublishPostingRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Role, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E7_2_1 },
    { ref: InternalTerms, source: E7_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to upload these requisitions in order for applications to be received", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
