import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_3 } from "../../../handles.ts";
import { AgreedDemandDecision, Founder, ServiceDemandLinesInTheForecastRequest } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20044, name: "Collaborate with customers"
// APQC PCF 8.0, element 20044, definition: "Providing a collaborative meeting in which to engage the customer to understand the scope of their needs and constructing solutions based on need and constraints."
// Ours, printed from the slots below, name: "Gather the information about the work customers expect to ask for"
// Ours, printed from the slots below, definition: "Gather the information about the work customers expect to ask for, so that anyone who may see it can rely on what is on record about the work customers expect to ask for. What it says is stated by a service demand lines in the forecast request that activity 5.2.1.3 raises. Where it comes from is stated by the relationship record and the service engagement record. What it is used for is stated by the agreed demand decision. That it is right is shown by nothing, because nothing checks what a customer expects until the work is ordered. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the relationship and service engagement records. It is held to the function switch and decision rights records. The founder performs it. It raises a service demand lines in the forecast request."
export const e5_2_1_3: Element = {
  id: "5.2.1.3", level: 4, parent: E5_2_1,
  pcf_id: 20044,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "the work customers expect to ask for" }, {
    holds: proposed({ request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_3 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: AgreedDemandDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks what a customer expects until the work is ordered" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
