import { E8, E8_4_4_1 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { InformationTemplate } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { DataObjectivesAndGovernanceDecision, InformationHealthComputation } from "../../shared/owed.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20765, name: "Manage information"
// APQC PCF 8.0, element 20765, definition: "Creating strategies to manage the organization's information and content. Outline the architecture for information. Administer information resources. Administer the management of data and content. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the information about the business as a whole"
// Ours, printed from the slots below, definition: "Manage the information about the business as a whole, so that anyone who may see it can rely on what is on record about the business as a whole. What it says is stated by the venture data model record. Where it comes from is stated by the knowledge sources record. What it is used for is stated by the data objectives and governance decision. That it is right is shown by information health, which activity 8.4.4.1 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when the intake of a new business is finished, a goal needs data the business does not hold, onboarding asks whether the business runs on other systems, a connection is added, a person asks to move a record type, an obligation is added, a record type is added, the yearly review falls due, a sync cadence passes or a connection fails. It reads the metric, product, requirement, system of record recommendation, people, architecture principle, obligation, permission and configuration item records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The IT agent performs it. It writes the goal, decision rights, decision record, service request, knowledge sources, data source check, change request, policy, request, connection, venture data model and ranking records. It records the data objectives and governance decision. It computes data capability, data lifecycle conformance and information health."
export const e8_4: Element = {
  id: "8.4", level: 2, parent: E8,
  pcf_id: 20765,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: VentureDataModel, words: "the business as a whole" }, {
    holds: proposed({ record: VentureDataModel }, TEMPLATE_DRAFT),
    source: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    used_for: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    correct: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
