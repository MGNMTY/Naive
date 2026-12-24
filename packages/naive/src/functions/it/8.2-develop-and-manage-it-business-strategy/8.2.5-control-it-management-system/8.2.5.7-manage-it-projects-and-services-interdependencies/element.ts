import { E8_2_5, E8_2_5_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItMeasuresAndAllocationDecision, ItPerformance, ItPerformanceComputation } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20689, name: "Manage IT projects and services interdependencies"
// APQC PCF 8.0, element 20689, definition: "Manage capabilities required for the successful delivery of information technology projects, which, by extension, affect the success of the overall IT services."
// Ours, printed from the slots below, name: "Keep up the information about which IT projects and services depend on each other"
// Ours, printed from the slots below, definition: "Keep up the information about which IT projects and services depend on each other, so that anyone who may see it can rely on what is on record about which IT projects and services depend on each other. What it says is stated by it performance, which activity 8.2.5.7 computes. Where it comes from is stated by the project record, the service record and the connection record. What it is used for is stated by the IT measures and allocation decision. That it is right is shown by nothing, because no record says who checked the links between projects and services. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because the links are worked out again on each read and are not kept. It starts when a period ends or IT spend crosses a line. It reads the project, service and connection records. It is held to the decision rights record. The IT agent performs it. It computes it performance."
export const e8_2_5_7: Element = {
  id: "8.2.5.7", level: 4, parent: E8_2_5,
  pcf_id: 20689,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Project, words: "which IT projects and services depend on each other" }, {
    holds: proposed({ computed: ItPerformanceComputation, from: E8_2_5_7 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Project }, { record: Service }, { record: Connection }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says who checked the links between projects and services" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the links are worked out again on each read and are not kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
