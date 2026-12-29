import { E8_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";

// APQC PCF 8.0, element 20673, name: "Provide input to definition and prioritization of IT projects"
// APQC PCF 8.0, element 20673, definition: "Analyze the value driven through IT projects and redefine and/or reprioritize. Evaluate planning, organizing, and implementation of IT projects based on research outcomes and business objectives."
// Ours, printed from the slots below, name: "Give the assessment of the fit between each IT project and the way systems are built"
// Ours, printed from the slots below, definition: "Give the assessment of the fit between each IT project and the way systems are built, so that whether the fit between each IT project and the way systems are built is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the architecture principle record. The evidence is stated by the configuration item record and the connection record. What was found is stated by nothing, because the finding is handed to whoever ranks the projects and no record keeps it. Who judges is stated by the decision rights record. What is done about it is stated by the project record. It starts when the architecture principle record is written or the decision record record is written. It reads the architecture principle, configuration item, connection, decision record and project records. It is held to the decision rights record. The IT agent performs it. It writes the request record."
export const e8_2_3_4: Element = {
  id: "8.2.3.4", level: 4, parent: E8_2_3,
  pcf_id: 20673,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the fit between each IT project and the way systems are built" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ none: "the finding is handed to whoever ranks the projects and no record keeps it" }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
