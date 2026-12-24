import { E13_2_3_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CommunicationTemplate, TrainingTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { Skill } from "../../../../../../records/types/skill.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 11125, name: "Create training and communication plans"
// APQC PCF 8.0, element 11125, definition: "Designing a plan for equipping the project team with the necessary skills and abilities to fulfill their roles and responsibilities in the project effectively and efficiently. Offer formal training, mentoring, or coaching. Initiate informal conversations. Communicate messages during the project."
// Ours, printed from the slots below, name: "Plan the training in the work of a project"
// Ours, printed from the slots below, definition: "Plan the training in the work of a project, so that people can do what the work of a project asks of them, and not only recall it. What people cannot do yet is stated by the skill record. Who is trained is stated by the people record and the project record. What they learn is stated by the project record. When it happens, and who gives it, is stated by the project record. That they can do it now is shown by the training record. Its other object is the communication about a project and what it will change, so that the people a project and what it will change matters to know what they need to know, in time to use it. Whom it is for is stated by the project stakeholder register record. What it says is stated by the project record. In whose name it is sent is stated by the project record. Where and when it reaches them is stated by the project stakeholder register record. What it changed is seen from the project stakeholder register record. It goes out only once approved by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_3_3_4: Element = {
  id: "13.2.3.3.4", level: 5, parent: E13_2_3_3,
  pcf_id: 11125,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Project, words: "the work of a project" }, {
    gap: proposed({ record: Skill }, TEMPLATE_DRAFT),
    who: proposed([{ record: People }, { record: Project }], TEMPLATE_DRAFT),
    content: proposed({ record: Project }, TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(CommunicationTemplate, { of: Project, words: "a project and what it will change" }, {
      audience: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      message: proposed({ record: Project }, TEMPLATE_DRAFT),
      sender: proposed({ record: Project }, TEMPLATE_DRAFT),
      channel: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      effect: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
      approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
