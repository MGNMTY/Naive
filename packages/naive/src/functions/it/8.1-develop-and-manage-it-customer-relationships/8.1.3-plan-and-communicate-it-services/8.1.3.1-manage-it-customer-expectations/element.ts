import { E8_1_3, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItServiceCatalogDocument, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20618, name: "Manage IT customer expectations"
// APQC PCF 8.0, element 20618, definition: "Managing customer expectations of the existing IT environment while considering how it will affect the business."
// Ours, printed from the slots below, name: "Keep up the information about what people may expect from each IT service"
// Ours, printed from the slots below, definition: "Keep up the information about what people may expect from each IT service, so that anyone who may see it can rely on what is on record about what people may expect from each IT service. What it says is stated by the service record and the it service level record. Where it comes from is stated by the service record and the team plan record. What it is used for is stated by the IT service catalog record. That it is right is shown by it service performance, which activity 8.1.7.1 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long an old promise of hours or support is kept. It starts when the IT service catalog changes or an IT service level changes. It reads the service and team plan records. It is held to the publication policy record. The IT agent performs it. It writes the service record."
export const e8_1_3_1: Element = {
  id: "8.1.3.1", level: 4, parent: E8_1_3,
  pcf_id: 20618,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Service, words: "what people may expect from each IT service" }, {
    holds: proposed([{ record: Service }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    source: proposed([{ record: Service }, { record: TeamPlan }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    correct: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an old promise of hours or support is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
