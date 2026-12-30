import { E13_4_3_4, E13_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, KmApproachesDecision, KmStrategyDecision } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11108, name: "Develop change management approaches"
// APQC PCF 8.0, element 11108, definition: "Creating approaches for effectively administering the changes in knowledge management. Design an approach that transforms individuals, teams, and the organization to a desired future state represented by the change."
// Ours, printed from the slots below, name: "Design the process for bringing people over to a new way of keeping knowledge"
// Ours, printed from the slots below, definition: "Design the process for bringing people over to a new way of keeping knowledge, so that bringing people over to a new way of keeping knowledge comes out the same way each time, whoever does the work. What starts it is stated by the KM approaches decision. What it takes in is stated by the change request record and the strategic initiative record. The steps are stated by the KM strategy decision. The rules it is held to are stated by the decision rights record. What comes out is stated by the change request record. Whether it goes right is seen from change adoption, which activity 13.4.3.4 computes. Who answers for it is stated by nothing, because the strategy names no one person who leads people through the change. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the KM strategy and strategic initiative records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, project, project stakeholder register, request and employee communication records. It records the KM strategy decision."
export const e13_5_1_8: Element = {
  id: "13.5.1.8", level: 4, parent: E13_5_1,
  pcf_id: 11108,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ChangeRequest, words: "bringing people over to a new way of keeping knowledge" }, {
    start: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ChangeRequest }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    steps: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "the strategy names no one person who leads people through the change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: KmStrategyDecision, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KmStrategyDecision, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
