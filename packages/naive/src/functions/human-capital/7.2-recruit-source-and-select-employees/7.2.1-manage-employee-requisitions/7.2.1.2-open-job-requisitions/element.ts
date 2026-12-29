import { E7_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 10446, name: "Open job requisitions"
// APQC PCF 8.0, element 10446, definition: "Developing specific job requisitions, and ensuring their accessibility. Create and open a job requisition to fill the vacant positions within the organization. Clearly describe the job title, department, fill date, and the requisite skills and qualifications for the job."
// Ours, printed from the slots below, name: "Open each request for a person to fill an empty role"
// Ours, printed from the slots below, definition: "Open each request for a person to fill an empty role, so that whoever asks for a person to fill an empty role gets a fair answer in time. Who asks is stated by the job requisition record. What is asked is stated by the job requisition record and the role record. What entitles them to it is stated by the team plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the job requisition record. The answer, and why, is stated by nothing, because a request that was only just opened has no answer yet. It starts when the team plan opens a person seat. It reads the team plan and role records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record."
export const e7_2_1_2: Element = {
  id: "7.2.1.2", level: 4, parent: E7_2_1,
  pcf_id: 10446,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("open", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: Role, words: "a person to fill an empty role" }, {
    asker: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    asked: proposed([{ record: JobRequisition }, { record: Role }], TEMPLATE_DRAFT),
    entitled: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    answer: proposed({ none: "a request that was only just opened has no answer yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: JobRequisition, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Role, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
