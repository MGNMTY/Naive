import { E13_10_1_1, E13_10_1_1_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DisclosureObligationsRequest, SustainabilityPolicyDecision, SustainabilityStatementDocument } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21591, name: "Define sustainability disclosure requirements"
// APQC PCF 8.0, element 21591, definition: "Defining and communicating sustainability disclosure requirements. Clarify and align disclosure requirements to other organizational reporting requirements and needs. Integrate preparation and reporting activities."
// Ours, printed from the slots below, name: "Define each requirement of public statements on sustainability"
// Ours, printed from the slots below, definition: "Define each requirement of public statements on sustainability, so that whoever makes public statements on sustainability, and whoever checks it, mean the same thing by done. What must hold is stated by a disclosure obligations request that task 13.10.1.1.1 raises and the sustainability policy decision. Where it comes from is stated by the obligation record and the relationship record. What must meet it is stated by the sustainability statement record. By when it must hold is stated by the obligation record. That it holds is shown by the publication policy record. It is changed or dropped only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the obligation and relationship records. It is held to the publication policy record. The capabilities agent performs it. It records the sustainability policy decision. It raises a disclosure obligations request."
export const e13_10_1_1_1: Element = {
  id: "13.10.1.1.1", level: 5, parent: E13_10_1_1,
  pcf_id: 21591,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Obligation, words: "public statements on sustainability" }, {
    must_hold: proposed([{ request: DisclosureObligationsRequest, raised_by: E13_10_1_1_1 }, { decision: SustainabilityPolicyDecision }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
