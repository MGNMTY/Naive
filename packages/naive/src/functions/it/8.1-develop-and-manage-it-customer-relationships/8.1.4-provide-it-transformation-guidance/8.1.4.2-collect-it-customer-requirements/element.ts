import { E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision } from "../../../../shared/owed.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { ItCustomerNeed } from "../../../../../records/types/it-customer-need.record.ts";

// APQC PCF 8.0, element 20625, name: "Collect IT customer requirements"
// APQC PCF 8.0, element 20625, definition: "Identifying existing or potential IT gaps between the expected business performance levels and current business outcomes."
// Ours, printed from the slots below, name: "Collect each requirement of a change to IT"
// Ours, printed from the slots below, definition: "Collect each requirement of a change to IT, so that whoever makes a change to IT, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the service request record and the requirement record. What must meet it is stated by the IT business case decision. By when it must hold is stated by the requirement record and the service request record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when a requirement is raised or an opportunity is raised. It reads the requirement and service request records. It is held to the decision rights record. The IT agent performs it. It writes the it customer need record. It records the IT business case decision."
export const e8_1_4_2: Element = {
  id: "8.1.4.2", level: 4, parent: E8_1_4,
  pcf_id: 20625,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "a change to IT" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ServiceRequest }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    due: proposed([{ record: Requirement }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }, { record: ItCustomerNeed, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
