import { E13_2_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, WorkItem } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ProjectStakeholderRegister } from "../../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 21456, name: "Adjust project plan as needed"
// APQC PCF 8.0, element 21456, definition: "Changes to project plans based upon internal and or external influences on the project. This would include the update to the project plan file, as well as the communication to the team."
// Ours, printed from the slots below, name: "Make each change to a project's plan"
// Ours, printed from the slots below, definition: "Make each change to a project's plan, so that a project's plan is altered on purpose, and what depended on the old way still works. What is altered is stated by the project record. Why it is made is stated by the work item record and the project record. Whom and what it touches is stated by the project stakeholder register record and the project record. What could go wrong is stated by nothing, because no record says what could go wrong when a project is altered part way. How it is undone is stated by nothing, because no record keeps how such a change to a project is undone. It is approved only by the decision rights record. That it took hold is shown by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_7: Element = {
  id: "13.2.3.4.7", level: 5, parent: E13_2_3_4,
  pcf_id: 21456,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Project, words: "a project's plan" }, {
    from_to: proposed({ record: Project }, TEMPLATE_DRAFT),
    reason: proposed([{ record: WorkItem }, { record: Project }], TEMPLATE_DRAFT),
    touches: proposed([{ record: ProjectStakeholderRegister }, { record: Project }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a project is altered part way" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how such a change to a project is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
