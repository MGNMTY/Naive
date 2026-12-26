import { E13_10_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DisclosureObligationsRequest, LongTermStrategy, SustainabilityPolicyDecision } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SustainabilityTopic } from "../../../../../records/types/sustainability-topic.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21590, name: "Identify sustainability requirements"
// APQC PCF 8.0, element 21590, definition: "Identifying, documenting, and communicating sustainability requirements. Closely examine all standards and matters of compliance relating to ESG. Determine protocols or standards to comply with, set by regulatory agencies or the organizations stakeholders."
// Ours, printed from the slots below, name: "Identify each requirement of a sustainable business"
// Ours, printed from the slots below, definition: "Identify each requirement of a sustainable business, so that whoever makes a sustainable business, and whoever checks it, mean the same thing by done. What must hold is stated by the sustainability policy decision. Where it comes from is stated by the obligation record, the long term strategy record and the relationship record. What must meet it is stated by the supplier record and the process record. By when it must hold is stated by the obligation record. That it holds is shown by the metric record and the obligation record. It is changed or dropped only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy, obligation, supplier and relationship records. It is held to the publication policy record. The capabilities agent performs it. It writes the sustainability topic record. It records the sustainability policy decision. It raises a disclosure obligations request."
export const e13_10_1_1: Element = {
  id: "13.10.1.1", level: 4, parent: E13_10_1,
  pcf_id: 21590,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.42), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Obligation, words: "a sustainable business" }, {
    must_hold: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: LongTermStrategy }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Supplier }, { record: Process }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed([{ record: Metric }, { record: Obligation }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
    { record: SustainabilityTopic, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
