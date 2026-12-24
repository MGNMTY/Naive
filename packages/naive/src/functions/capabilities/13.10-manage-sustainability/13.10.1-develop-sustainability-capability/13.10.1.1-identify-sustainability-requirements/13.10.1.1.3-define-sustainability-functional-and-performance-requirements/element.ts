import { E13_10_1_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, LongTermStrategy, SustainabilityPolicyDecision } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { Supplier } from "../../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 21593, name: "Define sustainability functional and performance requirements"
// APQC PCF 8.0, element 21593, definition: "Defining functional and performance requirements for sustainability. Align with ESG strategies, goals, and the implementation of sustainability efforts across the organization, provide a roadmap and visibility to shared and collective requirements."
// Ours, printed from the slots below, name: "Define each requirement of the work each team and supplier does for sustainability"
// Ours, printed from the slots below, definition: "Define each requirement of the work each team and supplier does for sustainability, so that whoever makes the work each team and supplier does for sustainability, and whoever checks it, mean the same thing by done. What must hold is stated by the sustainability policy decision. Where it comes from is stated by the long term strategy record and the obligation record. What must meet it is stated by the process record and the supplier record. By when it must hold is stated by nothing, because the decision gives no date by which the work must meet it. That it holds is shown by the metric record. It is changed or dropped only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy, obligation and supplier records. It is held to the publication policy record. The capabilities agent performs it. It records the sustainability policy decision."
export const e13_10_1_1_3: Element = {
  id: "13.10.1.1.3", level: 5, parent: E13_10_1_1,
  pcf_id: 21593,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Process, words: "the work each team and supplier does for sustainability" }, {
    must_hold: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: LongTermStrategy }, { record: Obligation }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Process }, { record: Supplier }], TEMPLATE_DRAFT),
    due: proposed({ none: "the decision gives no date by which the work must meet it" }, TEMPLATE_DRAFT),
    check: proposed({ record: Metric }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
