import { E8_7_5, E8_7_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SupportDemand, SupportDemandComputation } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20896, name: "Understand IT support demand patterns"
// APQC PCF 8.0, element 20896, definition: "Evaluate criticality catered by the IT support and expectations to resolve raised or identified issues. Determine the usual requests received for IT support for each area of IT operations. Ensure resolution to every identified or reported issue within specified SLAs."
// Ours, printed from the slots below, name: "Understand each need of the people who ask for IT support"
// Ours, printed from the slots below, definition: "Understand each need of the people who ask for IT support, so that the business can tell which needs of the people who ask for IT support are worth meeting, and when one has been met. Who has it is stated by the service request record and the support case record. What is lacking is stated by the service request record, the support case record and the bug record. Whether it is needed or wanted is stated by the service request record and the support case record. How often it is felt, and what it costs, is stated by support demand, which activity 8.7.5.1 computes. How it is met today is stated by the service request record and the support case record. That it is real is shown by the support case record and the service request record. What would count as met is stated by the support policy record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, service request and bug records. The IT agent performs it. It computes support demand."
export const e8_7_5_1: Element = {
  id: "8.7.5.1", level: 4, parent: E8_7_5,
  pcf_id: 20896,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: ServiceRequest, words: "the people who ask for IT support" }, {
    who: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    lack: proposed([{ record: ServiceRequest }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    kind: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    weight: proposed({ computed: SupportDemandComputation, from: E8_7_5_1 }, TEMPLATE_DRAFT),
    met_today: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    met_when: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
